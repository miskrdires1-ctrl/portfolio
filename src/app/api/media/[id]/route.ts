import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[a-z0-9]{10,40}$/i.test(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const media = await prisma.media.findUnique({
    where: { id },
    select: { id: true, filename: true, mimeType: true, size: true, sha256: true, kind: true, data: true },
  });
  if (!media) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const etag = `"${media.sha256.slice(0, 32)}"`;
  if (req.headers.get('if-none-match') === etag) {
    return new NextResponse(null, { status: 304, headers: { ETag: etag } });
  }

  const body = new Uint8Array(media.data);
  const isApk = media.kind === 'apk' || media.mimeType.includes('android');
  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': media.mimeType,
      'Content-Length': String(body.byteLength),
      'Content-Disposition': `${isApk ? 'attachment' : 'inline'}; filename="${media.filename.replace(/["\\\r\n]/g, '_')}"`,
      'Cache-Control': 'public, max-age=31536000, immutable',
      ETag: etag,
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
