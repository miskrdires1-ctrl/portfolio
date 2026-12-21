import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { clientIp, hashIp } from '@/lib/auth';
import { sendContactNotification } from '@/lib/email';

export const dynamic = 'force-dynamic';

const bodySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 characters).').max(80, 'Name must be 80 characters or fewer.'),
  email: z.string().trim().toLowerCase().max(160, 'Email must be 160 characters or fewer.').regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Enter a valid email address.'),
  subject: z.string().trim().max(120, 'Subject must be 120 characters or fewer.').optional().default(''),
  message: z.string().trim().min(20, 'Please write at least 20 characters so I can help properly.').max(4000, 'Message must be 4,000 characters or fewer.'),
  website: z.string().max(200).optional().default(''),
  elapsedMs: z.number().optional(),
});

const RATE_WINDOW_MIN = 10;
const RATE_MAX_PER_WINDOW = 3;
const RATE_MAX_PER_DAY = 10;

function tooMany(message: string, retryAfterSec: number) {
  return NextResponse.json(
    { ok: false, error: message },
    { status: 429, headers: { 'Retry-After': String(retryAfterSec) } },
  );
}

export async function POST(req: NextRequest) {
  const contentType = req.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return NextResponse.json({ ok: false, error: 'Unsupported content type.' }, { status: 415 });
  }
  const raw = await req.text();
  if (raw.length > 20_000) {
    return NextResponse.json({ ok: false, error: 'Message is too large.' }, { status: 413 });
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json({ ok: false, error: 'Please fix the highlighted fields.', fieldErrors }, { status: 400 });
  }

  const data = parsed.data;

  // Honeypot: bots fill every input. Pretend success without storing anything.
  if (data.website.trim() !== '') {
    return NextResponse.json({ ok: true, id: null, email: 'NOT_CONFIGURED' });
  }

  // Time trap: humans take a few seconds to write a real message.
  if (typeof data.elapsedMs === 'number' && data.elapsedMs < 2500) {
    return NextResponse.json({ ok: false, error: 'That was a little too fast — please review your message and submit again.' }, { status: 400 });
  }

  try {
    const ip = await clientIp();
    const ipHash = hashIp(ip);
    if (ipHash) {
      const now = Date.now();
      const sinceWindow = new Date(now - RATE_WINDOW_MIN * 60 * 1000);
      const sinceDay = new Date(now - 24 * 60 * 60 * 1000);
      const [recent, daily] = await Promise.all([
        prisma.contactMessage.count({ where: { ipHash, createdAt: { gte: sinceWindow } } }),
        prisma.contactMessage.count({ where: { ipHash, createdAt: { gte: sinceDay } } }),
      ]);
      if (recent >= RATE_MAX_PER_WINDOW) {
        return tooMany(`You have sent several messages in a short time. Please try again in ${RATE_WINDOW_MIN} minutes.`, RATE_WINDOW_MIN * 60);
      }
      if (daily >= RATE_MAX_PER_DAY) {
        return tooMany('Daily message limit reached for this connection. Please try again tomorrow.', 60 * 60);
      }
    }

    const saved = await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        subject: data.subject || null,
        message: data.message,
        ipHash,
        userAgent: (req.headers.get('user-agent') ?? '').slice(0, 250) || null,
      },
      select: { id: true },
    });

    const mail = await sendContactNotification({ name: data.name, email: data.email, subject: data.subject || null, message: data.message });
    await prisma.contactMessage.update({
      where: { id: saved.id },
      data: { emailStatus: mail.status, emailError: mail.error ?? null },
    });

    return NextResponse.json({ ok: true, id: saved.id, email: mail.status });
  } catch (err) {
    console.error('[contact] failed', err);
    return NextResponse.json({ ok: false, error: 'The contact service is temporarily unavailable. Please try again shortly.' }, { status: 503 });
  }
}
