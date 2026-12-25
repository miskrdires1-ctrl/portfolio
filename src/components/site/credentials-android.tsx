'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowRight, Award, Download } from 'lucide-react';
import { Reveal, useInView } from '@/components/site/reveal';
import { buttonClass } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type CertCategory = 'cloud' | 'development' | 'mobile' | 'ai' | 'awards';

export type CertTile = {
  id: string;
  title: string;
  issuer: string;
  issuerShort: string;
  year: number | null;
  credentialUrl: string | null;
  imageUrl: string | null;
  category: CertCategory;
};

export type ApkCard = {
  id: string;
  appName: string;
  shortName: string;
  version: string | null;
  sizeLabel: string | null;
  downloadUrl: string;
};

const CATEGORIES: { id: 'all' | CertCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'development', label: 'Development' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'ai', label: 'AI & Data' },
  { id: 'awards', label: 'Awards' },
];

const MAX_TILES = 6;

function AndroidGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <g fill="currentColor">
        <path d="M7.6 9.3a4.4 4.4 0 0 1 8.8 0H7.6z" />
        <g stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" fill="none">
          <path d="M8.8 5.9 7.7 4" />
          <path d="M15.2 5.9 16.3 4" />
        </g>
        <rect x="6.2" y="10.5" width="11.6" height="8" rx="1.7" />
        <rect x="4" y="10.6" width="1.7" height="6" rx=".85" />
        <rect x="18.3" y="10.6" width="1.7" height="6" rx=".85" />
        <rect x="8.3" y="19" width="1.8" height="2.9" rx=".9" />
        <rect x="13.9" y="19" width="1.8" height="2.9" rx=".9" />
      </g>
      <circle cx="9.9" cy="7.5" r=".65" fill="#86f3bd" />
      <circle cx="14.1" cy="7.5" r=".65" fill="#86f3bd" />
    </svg>
  );
}

function metaLine(version: string | null, sizeLabel: string | null) {
  return [version ? `v${version}` : null, sizeLabel].filter(Boolean).join(' · ');
}

function apkAriaLabel(a: ApkCard) {
  return `Download ${a.appName}${a.version ? ` v${a.version}` : ''} APK${a.sizeLabel ? ` (${a.sizeLabel})` : ''}`;
}

export function CredentialsAndroid({
  certificates,
  apks,
  totalApks,
}: {
  certificates: CertTile[];
  apks: ApkCard[];
  totalApks: number;
}) {
  const [cat, setCat] = useState<'all' | CertCategory>('all');
  const certStage = useInView<HTMLDivElement>('0px 0px -60px 0px');
  const apkStage = useInView<HTMLDivElement>('0px 0px -60px 0px');

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of certificates) map.set(c.category, (map.get(c.category) ?? 0) + 1);
    return map;
  }, [certificates]);

  const chips = CATEGORIES.filter((c) => c.id === 'all' || (counts.get(c.id) ?? 0) > 0);
  const filtered = cat === 'all' ? certificates : certificates.filter((c) => c.category === cat);
  const tiles = filtered.slice(0, MAX_TILES);
  const bigApks = apks.slice(0, 2);
  const moreApks = apks.slice(2, 4);

  return (
    <section className="mx-auto max-w-[1240px] px-4 pt-12 sm:px-6 sm:pt-14" aria-label="Credentials and Android applications">
      <div className="grid gap-5 lg:grid-cols-2">
        {/* ------------------------------------------------------ Credentials */}
        <Reveal className="min-w-0">
          <article className="relative flex h-full flex-col overflow-hidden rounded-[22px] border border-white/[0.08] bg-[linear-gradient(180deg,rgba(15,28,24,0.82)_0%,rgba(7,14,12,0.94)_100%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-7">
            <div className="cr-glow-a" aria-hidden="true" />

            <p className="relative flex items-center gap-2.5 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#9fb3ab]">
              <span className="size-[7px] rounded-full bg-site-accent shadow-[0_0_12px_var(--site-glow-strong)]" aria-hidden="true" />
              Credentials
            </p>
            <h2 className="hero-serif relative mt-3.5 text-[26px] font-semibold leading-[1.12] tracking-[-0.012em] text-site-ink sm:text-[30px]">
              Verified Certificates &amp; Credentials
            </h2>
            <p className="relative mt-2.5 max-w-lg text-[14.5px] leading-relaxed text-[#93a59e]">
              Professional accreditations, cloud certifications, and technical specializations.
            </p>

            <div role="group" aria-label="Filter certificates by category" className="relative mt-5 flex flex-wrap gap-1.5">
              {chips.map((c) => {
                const active = c.id === cat;
                const count = c.id === 'all' ? certificates.length : (counts.get(c.id) ?? 0);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCat(c.id)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11.5px] font-medium leading-none transition-all duration-200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent/50',
                      active
                        ? 'border-[rgba(61,220,151,0.45)] bg-[rgba(61,220,151,0.14)] text-[#9bf5cc] shadow-[0_0_18px_-6px_rgba(61,220,151,0.55)]'
                        : 'border-white/[0.09] bg-white/[0.03] text-[#93a59e] hover:border-white/20 hover:text-site-ink',
                    )}
                  >
                    {c.label}
                    {c.id === 'all' ? (
                      <span className={cn('tabular', active ? 'text-site-accent/80' : 'text-site-muted')}>({count})</span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div ref={certStage.ref} className={cn('cr-stage relative mt-5', certStage.inView && 'is-in')}>
              {tiles.length > 0 ? (
                <ul key={cat} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                  {tiles.map((cert, i) => {
                    const verified = Boolean(cert.credentialUrl);
                    return (
                      <li key={cert.id} className="cr-tile min-w-0" style={{ '--i': i } as CSSProperties}>
                        <a
                          href={cert.credentialUrl ?? '/certificates'}
                          {...(cert.credentialUrl ? { target: '_blank', rel: 'noreferrer' } : {})}
                          title={cert.title}
                          aria-label={`${cert.title} — ${cert.issuer}${verified ? ' (verified credential)' : ''}`}
                          className="group relative block overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b1512] transition-[translate,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-[rgba(134,243,189,0.42)] hover:shadow-[0_20px_44px_-24px_rgba(61,220,151,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent/50"
                        >
                          <span className="relative block aspect-[4/3] overflow-hidden bg-white">
                            {cert.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={cert.imageUrl}
                                alt=""
                                width={440}
                                height={330}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                              />
                            ) : (
                              <span className="grid h-full w-full place-items-center bg-[#0d1915] text-site-accent">
                                <Award className="size-7" />
                              </span>
                            )}
                            <span className="cr-shot-fade pointer-events-none absolute inset-x-0 bottom-0 h-1/2" aria-hidden="true" />
                          </span>
                          <span className="absolute bottom-1.5 left-1.5 inline-flex max-w-[calc(100%-0.75rem)] items-center gap-1 rounded-full border border-white/10 bg-[#08120f]/85 px-1.5 py-1 text-[10px] font-medium leading-none text-[#d5e3de] backdrop-blur sm:gap-1.5 sm:px-2 sm:text-[10.5px]">
                            <span
                              className={cn(
                                'size-1.5 shrink-0 rounded-full',
                                verified ? 'bg-site-accent shadow-[0_0_8px_var(--site-glow-strong)]' : 'bg-[#8f9e99]',
                              )}
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {verified
                                ? `Verified · ${cert.issuerShort}`
                                : cert.year
                                  ? `Issued ${cert.year}`
                                  : cert.issuerShort}
                            </span>
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="cr-tile rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-10 text-center text-sm text-site-muted">
                  No certificates are published in this category yet.
                </p>
              )}
            </div>

            <div className="relative mt-auto pt-6">
              <Link href="/certificates" className={buttonClass('panel', 'sm', 'h-10 rounded-full px-5')}>
                View All {certificates.length} Certificates <ArrowRight className="size-4" />
              </Link>
            </div>
          </article>
        </Reveal>

        {/* ----------------------------------------------------- Android apps */}
        <Reveal delay={0.08} className="min-w-0">
          <article className="relative flex h-full flex-col overflow-hidden rounded-[22px] border border-white/[0.08] bg-[linear-gradient(180deg,rgba(15,28,24,0.82)_0%,rgba(7,14,12,0.94)_100%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-7">
            <div className="cr-glow-b" aria-hidden="true" />

            <p className="relative flex items-center gap-2.5 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#9fb3ab]">
              <span className="size-[7px] rounded-full bg-site-accent shadow-[0_0_12px_var(--site-glow-strong)]" aria-hidden="true" />
              Mobile Engineering
            </p>
            <h2 className="hero-serif relative mt-3.5 text-[26px] font-semibold leading-[1.12] tracking-[-0.012em] text-site-ink sm:text-[30px]">
              Android Applications &amp; APK Downloads
            </h2>
            <p className="relative mt-2.5 max-w-lg text-[14.5px] leading-relaxed text-[#93a59e]">
              Production-ready mobile applications developed for Android ecosystem.
            </p>

            <div ref={apkStage.ref} className={cn('apk-stage relative mt-6', apkStage.inView && 'is-in')}>
              {bigApks.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {bigApks.map((a, i) => (
                      <a
                        key={a.id}
                        href={a.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={apkAriaLabel(a)}
                        className="apk-card group relative flex min-h-[190px] flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[linear-gradient(158deg,rgba(21,40,34,0.9)_0%,rgba(8,17,14,0.96)_100%)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-[translate,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-[rgba(134,243,189,0.4)] hover:shadow-[0_24px_54px_-26px_rgba(61,220,151,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent/50"
                        style={{ '--i': i } as CSSProperties}
                      >
                        <span className="apk-glow" aria-hidden="true" />
                        <span className="relative flex items-start justify-between gap-2">
                          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[linear-gradient(140deg,#86f3bd,#3ddc97_55%,#1fbf7a)] text-[#04150d] shadow-[0_10px_24px_-12px_rgba(61,220,151,0.85)]">
                            <AndroidGlyph className="size-5" />
                          </span>
                          <span
                            className="pointer-events-none -mr-1.5 -mt-1 block w-[76px] shrink-0 rotate-[10deg] transition-[translate,rotate] duration-500 ease-out group-hover:-translate-y-1 group-hover:rotate-[5deg]"
                            aria-hidden="true"
                          >
                            <span className="block rounded-[16px] border-[4px] border-[#1b2b25] bg-[#08120f] p-1.5 shadow-[0_18px_38px_-16px_rgba(0,0,0,0.85)]">
                              <span className="block rounded-[9px] bg-[radial-gradient(95%_70%_at_50%_0%,rgba(61,220,151,0.34),rgba(8,18,15,0)_72%)] px-1 pb-3.5 pt-3.5 text-center">
                                <span className="bg-gradient-accent mx-auto grid size-6 place-items-center rounded-lg text-site-accent-ink">
                                  <AndroidGlyph className="size-[15px]" />
                                </span>
                                <span className="mt-1.5 block truncate text-[8px] font-bold leading-tight text-white">{a.shortName.split(' ')[0]}</span>
                                {a.version ? <span className="mt-0.5 block text-[7px] leading-tight text-white/50">v{a.version}</span> : null}
                              </span>
                            </span>
                          </span>
                        </span>
                        <span className="relative mt-auto block pt-3">
                          <span className="block truncate text-[14px] font-semibold tracking-[-0.01em] text-site-ink">{a.shortName}</span>
                          <span className="mt-1.5 flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-medium text-[#9bf5cc]">
                            Download APK
                            <Download className="size-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
                          </span>
                          <span className="tabular mt-0.5 block truncate text-[11.5px] text-site-muted">{metaLine(a.version, a.sizeLabel)}</span>
                        </span>
                      </a>
                    ))}
                  </div>

                  {moreApks.length > 0 ? (
                    <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                      {moreApks.map((a, i) => (
                        <li key={a.id} className="apk-row min-w-0" style={{ '--i': i + 2 } as CSSProperties}>
                          <a
                            href={a.downloadUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={apkAriaLabel(a)}
                            className="group flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5 transition-[translate,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[rgba(134,243,189,0.34)] hover:bg-[rgba(61,220,151,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent/50 sm:p-3"
                          >
                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-site-accent-soft text-site-accent">
                              <AndroidGlyph className="size-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[12.5px] font-medium text-site-ink">{a.shortName}</span>
                              <span className="tabular mt-0.5 block truncate text-[11px] text-site-muted">{metaLine(a.version, a.sizeLabel)}</span>
                            </span>
                            <span className="grid size-7 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-[#9bf5cc] transition-colors duration-200 group-hover:border-[rgba(134,243,189,0.5)] group-hover:bg-[rgba(61,220,151,0.16)]">
                              <Download className="size-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </>
              ) : (
                <p className="apk-card rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-10 text-center text-sm text-site-muted">
                  No APK builds are published yet.
                </p>
              )}
            </div>

            <div className="relative mt-auto pt-6">
              <Link href="/android" className={buttonClass('panel', 'sm', 'h-10 rounded-full px-5')}>
                Explore All {totalApks > 0 ? `${totalApks} ` : ''}APKs <ArrowRight className="size-4" />
              </Link>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
