'use client';

import { useRef, useState } from 'react';
import { BadgeCheck, ExternalLink } from 'lucide-react';
import { CopyButton } from '@/components/site/copy-button';
import { buttonClass } from '@/components/ui/button';
import { cn, formatDate } from '@/lib/utils';

export type CertItem = {
  id: string;
  title: string;
  issuer: string;
  issuedAt: string | null;
  credentialId: string | null;
  credentialUrl: string | null;
  imageUrl: string | null;
  /** True only when a public verification link exists. */
  verified: boolean;
};

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'issuer record';
  }
}

export function CertificateGallery({ items, label }: { items: CertItem[]; label: string }) {
  const [index, setIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  if (items.length === 0) return null;
  const active = items[Math.min(index, items.length - 1)];
  const baseId = `cert-${label.replace(/\W+/g, '-').toLowerCase()}`;

  function select(i: number, focus = false) {
    const next = (i + items.length) % items.length;
    setIndex(next);
    if (focus) tabRefs.current[next]?.focus();
  }

  function onTabKey(e: React.KeyboardEvent<HTMLButtonElement>, i: number) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      select(i + 1, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      select(i - 1, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      select(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      select(items.length - 1, true);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Preview */}
      <div className="lg:col-span-7">
        <div
          id={`${baseId}-panel`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${active.id}`}
          className="overflow-hidden rounded-lg border border-site-line bg-site-panel"
        >
          <div className="flex items-center gap-2 border-b border-site-line2 px-3.5 py-2.5">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="size-2 rounded-full bg-site-line" />
              <span className="size-2 rounded-full bg-site-line" />
              <span className="size-2 rounded-full bg-site-line" />
            </span>
            <span className="ml-1 truncate font-mono text-[11px] text-site-muted">{active.issuer}</span>
            <span className="ml-auto font-mono text-[11px] text-site-muted">
              {index + 1} / {items.length}
            </span>
          </div>
          <div className="grid place-items-center bg-[#f3f1ec] p-3 sm:p-5">
            {active.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={active.id}
                src={active.imageUrl}
                alt={`${active.title} — certificate issued by ${active.issuer}`}
                width={1200}
                height={900}
                className="max-h-[62vh] w-full rounded-sm object-contain"
                decoding="async"
                fetchPriority={active.id === items[0].id ? 'high' : 'auto'}
              />
            ) : (
              <p className="py-20 text-sm text-[#5b5f63]">No image was uploaded for this certificate.</p>
            )}
          </div>
        </div>
      </div>

      {/* Detail + thumbnails */}
      <div className="flex flex-col justify-between gap-8 lg:col-span-5">
        <div className="relative isolate">
          <div
            className="pointer-events-none absolute -inset-6 -z-10 rounded-[28px] bg-[radial-gradient(60%_60%_at_70%_20%,var(--site-glow-strong),transparent_70%)] blur-2xl"
            aria-hidden="true"
          />
          <div className="glass-panel rounded-xl p-6 sm:p-7" aria-live="polite">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-site-accent">
              {active.issuer}
              {active.verified ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-site-accent/35 bg-site-accent-soft px-2 py-0.5 text-[10px] tracking-[0.1em] text-site-accent">
                  <BadgeCheck className="size-3" aria-hidden="true" /> Verified link
                </span>
              ) : null}
            </p>
            <h3 className="site-heading mt-3 text-[26px] leading-[1.15] text-site-ink sm:text-[30px]">{active.title}</h3>

            <dl className="mt-6 divide-y divide-site-line2 border-y border-site-line2 text-sm">
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-site-muted">Completion date</dt>
                <dd className="text-right font-medium text-site-ink">
                  {active.issuedAt ? formatDate(active.issuedAt, { month: 'long' }) : 'Not stated on document'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-site-muted">Credential ID</dt>
                <dd className="flex min-w-0 items-center gap-2 text-right">
                  {active.credentialId ? (
                    <>
                      <span className="break-all font-mono text-[12.5px] text-site-ink">{active.credentialId}</span>
                      <CopyButton value={active.credentialId} label="Copy" className="h-6 shrink-0" />
                    </>
                  ) : (
                    <span className="text-site-ink2">Not printed on the document</span>
                  )}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-site-muted">Verification</dt>
                <dd className="text-right font-medium text-site-ink">
                  {active.credentialUrl ? hostOf(active.credentialUrl) : 'No public link exists'}
                </dd>
              </div>
            </dl>

            {active.credentialUrl ? (
              <a href={active.credentialUrl} target="_blank" rel="noreferrer" className={buttonClass('accent', 'default', 'mt-6 w-full')}>
                Verify on {hostOf(active.credentialUrl)} <ExternalLink className="size-4" />
              </a>
            ) : (
              <p className="mt-6 text-[13px] leading-relaxed text-site-muted">
                This document has no public verification page, so it is shown as an image only and is not labelled as verified.
              </p>
            )}
          </div>
        </div>

        {items.length > 1 ? (
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted" id={`${baseId}-rail-label`}>
              {items.length} documents — select to preview
            </p>
            <div role="tablist" aria-label={`${label} certificates`} aria-orientation="horizontal" className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
              {items.map((item, i) => {
                const isActive = i === Math.min(index, items.length - 1);
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`${baseId}-tab-${item.id}`}
                    aria-label={`${item.title} — ${item.issuer}`}
                    aria-selected={isActive}
                    aria-controls={`${baseId}-panel`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => select(i)}
                    onKeyDown={(e) => onTabKey(e, i)}
                    className={cn(
                      'group w-[104px] shrink-0 rounded-md border p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-accent',
                      isActive ? 'border-site-accent bg-site-accent-soft' : 'border-site-line hover:border-site-accent/50',
                    )}
                  >
                    <span className="grid aspect-[4/3] place-items-center overflow-hidden rounded-sm bg-[#f3f1ec]">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.imageUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain" />
                      ) : null}
                    </span>
                    <span className={cn('mt-1.5 block truncate text-[11px] font-medium', isActive ? 'text-site-ink' : 'text-site-ink2')}>{item.issuer}</span>
                    <span className="block truncate text-[10.5px] text-site-muted">{item.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
