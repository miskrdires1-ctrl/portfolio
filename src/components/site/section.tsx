import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/site/reveal';

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  tone = 'light',
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
  tone?: 'light' | 'dark';
}) {
  return (
    <Reveal className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <div className="max-w-2xl">
        <p className={tone === 'dark' ? 'text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-300' : 'text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700'}>
          {eyebrow}
        </p>
        <h2 className={tone === 'dark' ? 'mt-2 text-[26px] font-bold leading-tight tracking-[-0.025em] text-white sm:text-[32px]' : 'mt-2 text-[26px] font-bold leading-tight tracking-[-0.025em] text-ink sm:text-[32px]'}>
          {title}
        </h2>
        {description ? (
          <p className={tone === 'dark' ? 'mt-2.5 text-[15px] leading-relaxed text-white/65' : 'mt-2.5 text-[15px] leading-relaxed text-muted'}>{description}</p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className={
            tone === 'dark'
              ? 'inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-200 hover:text-white'
              : 'inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800'
          }
        >
          {action.label} <ArrowRight className="size-4" />
        </Link>
      ) : null}
    </Reveal>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="hero-glow relative overflow-hidden text-white">
      <div className="grid-lines absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-14 sm:px-6 sm:pb-16 sm:pt-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-300">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-[34px] font-bold leading-[1.08] tracking-[-0.03em] sm:text-[46px]">{title}</h1>
        {description ? <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-white/70">{description}</p> : null}
        {children ? <div className="mt-7">{children}</div> : null}
      </div>
    </section>
  );
}

export function StatTile({
  label,
  value,
  hint,
  tone = 'light',
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'light' | 'dark';
}) {
  const dark = tone === 'dark';
  return (
    <div className={dark ? 'rounded-xl border border-white/12 bg-white/[0.055] px-4 py-3.5 backdrop-blur' : 'rounded-xl border border-line bg-white px-4 py-3.5 shadow-card'}>
      <p className={dark ? 'text-[10.5px] font-semibold uppercase tracking-[0.15em] text-white/50' : 'text-[10.5px] font-semibold uppercase tracking-[0.15em] text-muted'}>{label}</p>
      <p className={dark ? 'tabular mt-1 text-[26px] font-bold leading-none tracking-[-0.02em] text-white' : 'tabular mt-1 text-[26px] font-bold leading-none tracking-[-0.02em] text-ink'}>{value}</p>
      {hint ? <p className={dark ? 'mt-1.5 text-xs text-white/50' : 'mt-1.5 text-xs text-muted'}>{hint}</p> : null}
    </div>
  );
}
