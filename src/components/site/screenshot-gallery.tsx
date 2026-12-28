'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';

export type GalleryShot = { id: string; url: string; caption: string };

export function ScreenshotGallery({ shots }: { shots: GalleryShot[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const close = useCallback(() => setIndex(null), []);
  const step = useCallback(
    (dir: number) => setIndex((i) => (i === null ? i : (i + dir + shots.length) % shots.length)),
    [shots.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [index, close, step]);

  if (shots.length === 0) return null;
  const active = index !== null ? shots[index] : null;

  return (
    <>
      <div className={shots.length === 1 ? 'grid gap-4' : 'grid gap-4 sm:grid-cols-2'}>
        {shots.map((shot, i) => (
          <button
            key={shot.id}
            type="button"
            onClick={() => setIndex(i)}
            className="group relative overflow-hidden rounded-xl border border-site-line bg-[#101214] text-left shadow-site transition-all hover:-translate-y-0.5 hover:border-site-accent/45"
            aria-label={`Enlarge screenshot: ${shot.caption || `Screenshot ${i + 1}`}`}
          >
            <Image
              src={shot.url}
              alt={shot.caption || `Screenshot ${i + 1}`}
              width={1280}
              height={800}
              sizes="(min-width: 640px) 540px, 100vw"
              className="aspect-[16/10] w-full object-cover object-top"
            />
            <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg bg-[#101214]/70 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
              <Maximize2 className="size-4" />
            </span>
            {shot.caption ? (
              <span className="block border-t border-site-line bg-site-panel px-3.5 py-2.5 text-[13px] font-medium text-site-ink2">{shot.caption}</span>
            ) : null}
          </button>
        ))}
      </div>

      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Screenshot viewer"
          className="fixed inset-0 z-[100] flex flex-col bg-[#101214]/94 p-4 backdrop-blur-sm sm:p-8"
          onClick={close}
        >
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 text-white">
            <p className="min-w-0 truncate text-sm text-white/80">
              {active.caption || 'Screenshot'} <span className="ml-2 font-mono text-xs text-white/45">{index! + 1}/{shots.length}</span>
            </p>
            <button type="button" onClick={close} className="grid size-10 shrink-0 place-items-center rounded-lg border border-white/20 bg-white/10 hover:bg-white/20" aria-label="Close viewer">
              <X className="size-5" />
            </button>
          </div>
          <div className="relative mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center py-4" onClick={(e) => e.stopPropagation()}>
            {shots.length > 1 ? (
              <button type="button" onClick={() => step(-1)} className="absolute left-0 z-10 grid size-10 place-items-center rounded-full border border-white/20 bg-[#101214]/70 text-white hover:bg-white/15" aria-label="Previous screenshot">
                <ChevronLeft className="size-5" />
              </button>
            ) : null}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={active.url} alt={active.caption || 'Screenshot'} className="max-h-full max-w-full rounded-xl border border-white/10 object-contain shadow-2xl" />
            {shots.length > 1 ? (
              <button type="button" onClick={() => step(1)} className="absolute right-0 z-10 grid size-10 place-items-center rounded-full border border-white/20 bg-[#101214]/70 text-white hover:bg-white/15" aria-label="Next screenshot">
                <ChevronRight className="size-5" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
