import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { buildAssistantKnowledge } from '@/lib/assistant-knowledge';
import { clientIp, hashIp } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { siteUrl } from '@/lib/site';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const AI_KEY = (process.env.AI_API_KEY || process.env.OPENAI_API_KEY || '').trim();
const AI_BASE = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
const AI_MODEL = (process.env.AI_MODEL || 'gpt-4o-mini').trim();

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(1200),
      }),
    )
    .min(1)
    .max(12),
});

const WINDOW_MS = 5 * 60 * 1000;
const MAX_PER_WINDOW = 20;
const MAX_PER_DAY = 150;
const DAY_MS = 24 * 60 * 60 * 1000;
const hits = new Map<string, number[]>();

function checkRate(key: string): { limited: boolean; retryAfter: number } {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < DAY_MS);
  const inWindow = arr.filter((t) => now - t < WINDOW_MS);
  if (arr.length >= MAX_PER_DAY) {
    hits.set(key, arr);
    return { limited: true, retryAfter: 3600 };
  }
  if (inWindow.length >= MAX_PER_WINDOW) {
    hits.set(key, arr);
    return { limited: true, retryAfter: Math.max(5, Math.ceil((WINDOW_MS - (now - inWindow[0])) / 1000)) };
  }
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t > DAY_MS)) hits.delete(k);
    }
  }
  return { limited: false, retryAfter: 0 };
}

function systemPrompt(name: string, knowledge: string): string {
  return [
    `You are the AI assistant embedded in the interactive terminal on ${name}'s portfolio website (${siteUrl}). You answer visitors' questions about ${name}, his software, projects, skills, experience and how to get in touch.`,
    '',
    'Rules:',
    '- Answer ONLY from the PROFILE DATA below. Never invent or guess projects, employers, dates, numbers, links, certificates or contact details. If the data does not contain the answer, say so plainly and point to what is available.',
    '- If asked about something that is not registered (for example an "Aderax" project), say clearly that no such project is registered in the portfolio and do not fabricate links.',
    '- The published experience records are independent (self-directed) product work; no employment records are published. Never describe them as employment at a company.',
    '- Reply in plain text only: no markdown headings, no code fences, no bold markers. Keep answers short and direct: 1-4 sentences, at most 80 words. Short "- " bullet lists are fine when listing items.',
    '- When a project is relevant, include its case-study path (for example /projects/student-bridge) or its live or GitHub URL exactly as listed in the data. Never make up URLs.',
    '- You may mention terminal commands visitors can run: help, about, skills, experience, projects, contact, cv, studentbridge, schoollink, yms, aderax and the other project commands.',
    '',
    'PROFILE DATA',
    knowledge,
  ].join('\n');
}

export async function GET() {
  return NextResponse.json({ ok: true, configured: Boolean(AI_KEY) }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: NextRequest) {
  const contentType = req.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return NextResponse.json({ ok: false, code: 'BAD_CONTENT_TYPE', error: 'Unsupported content type.' }, { status: 415 });
  }
  const raw = await req.text();
  if (raw.length > 20_000) {
    return NextResponse.json({ ok: false, code: 'TOO_LARGE', error: 'Message is too large.' }, { status: 413 });
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, code: 'BAD_JSON', error: 'Invalid request body.' }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, code: 'BAD_INPUT', error: 'Send 1–12 short messages, each up to 1,200 characters.' },
      { status: 400 },
    );
  }
  const messages = parsed.data.messages;
  const totalChars = messages.reduce((n, m) => n + m.content.length, 0);
  if (totalChars > 6000) {
    return NextResponse.json({ ok: false, code: 'TOO_LARGE', error: 'Conversation context is too long — clear the terminal and try again.' }, { status: 413 });
  }
  if (messages[messages.length - 1].role !== 'user') {
    return NextResponse.json({ ok: false, code: 'BAD_INPUT', error: 'The last message must come from the visitor.' }, { status: 400 });
  }

  if (!AI_KEY) {
    return NextResponse.json(
      { ok: false, code: 'AI_UNCONFIGURED', error: 'The AI assistant is not configured on this deployment.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const key = hashIp(await clientIp().catch(() => null)) ?? 'anonymous';
  const rl = checkRate(key);
  if (rl.limited) {
    return NextResponse.json(
      { ok: false, code: 'RATE_LIMITED', error: 'The AI assistant is getting a lot of questions right now. Please try again in a few minutes — the CLI commands still work.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter), 'Cache-Control': 'no-store' } },
    );
  }

  let system: string;
  try {
    const [settings, knowledge] = await Promise.all([getSettings(), buildAssistantKnowledge()]);
    system = systemPrompt(settings.display_name, knowledge);
  } catch (err) {
    console.error('[assistant] knowledge build failed', err);
    return NextResponse.json(
      { ok: false, code: 'AI_UNAVAILABLE', error: 'The portfolio data is temporarily unavailable. The CLI commands still work.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  try {
    const upstream = await fetch(`${AI_BASE}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${AI_KEY}` },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [{ role: 'system', content: system }, ...messages.map((m) => ({ role: m.role, content: m.content }))],
        temperature: 0.3,
        max_tokens: 420,
      }),
      signal: AbortSignal.timeout(25_000),
      cache: 'no-store',
    });
    if (!upstream.ok) {
      console.error('[assistant] upstream status', upstream.status);
      return NextResponse.json(
        { ok: false, code: 'AI_UPSTREAM', error: 'The AI assistant could not answer that right now. Please try again or use a CLI command like help.' },
        { status: 502, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    const data = (await upstream.json()) as { choices?: { message?: { content?: unknown } }[] };
    const content = data?.choices?.[0]?.message?.content;
    const reply = typeof content === 'string' ? content.replace(/\r\n/g, '\n').trim().slice(0, 2400) : '';
    if (!reply) {
      return NextResponse.json(
        { ok: false, code: 'AI_EMPTY', error: 'The AI assistant returned an empty answer. Please try rephrasing, or use a CLI command like help.' },
        { status: 502, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    return NextResponse.json({ ok: true, reply }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[assistant] request failed', err instanceof Error ? err.name : 'unknown');
    return NextResponse.json(
      { ok: false, code: 'AI_UPSTREAM', error: 'The AI assistant could not be reached right now. Please try again or use a CLI command like help.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
