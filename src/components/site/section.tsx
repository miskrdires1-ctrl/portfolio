import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/* Shared cream-editorial foundation for every inner page (same grid, cards and rhythm as the home page). */
export const CONTAINER = 'mx-auto w-full max-w-[1334px] px-5 sm:px-8 lg:px-[52px]';
export const CARD = 'rounded-2xl border border-[#1c1b19]/10 bg-white shadow-[0_26px_60px_-46px_rgba(40,32,20,0.5)]';
export const CARD_HOVER =
  'transition-all duration-200 hover:-translate-y-0.5 hover:border-[#a27e55]/50 hover:shadow-[0_20px_40px_-28px_rgba(40,32,20,0.55)]';

export function rise(delay: number): CSSProperties {
  return { '--d': `${delay}ms` } as CSSProperties;
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('flex items-center gap-3 text-[11.5px] font-medium uppercase tracking-[0.2em] text-site-accent', className)}>
      <span className="h-px w-7 bg-site-accent" aria-hidden="true" />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  action?: { href: string; label: string };
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <div className={cn('mb-9 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end', className)}>
      <div className="max-w-[62ch]">
        <SectionLabel>{eyebrow}</SectionLabel>
        <h2 className="site-heading mt-4 text-[28px] leading-[1.1] text-site-ink sm:text-[36px]">{title}</h2>
        {description ? <p className="mt-3.5 text-[15.5px] leading-[1.7] text-site-ink2">{description}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-site-line px-4 py-2 text-[13.5px] font-medium text-site-ink transition-colors hover:border-site-accent/60 hover:text-site-accent"
        >
          {action.label} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-site-line">
      <div className="site-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className={cn('relative', CONTAINER, 'pb-12 pt-10 sm:pb-14 sm:pt-14')}>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className={aside ? 'lg:col-span-7' : 'lg:col-span-9'}>
            <div className="hero-rise" style={rise(0)}>
              <SectionLabel>{eyebrow}</SectionLabel>
            </div>
            <h1 className="hero-serif hero-rise mt-5 max-w-[20ch] text-[38px] leading-[1.04] text-site-ink sm:text-[52px] lg:text-[60px]" style={rise(70)}>
              {title}
            </h1>
            {description ? (
              <p className="hero-rise mt-5 max-w-[60ch] text-[16.5px] leading-[1.75] text-site-ink2" style={rise(140)}>
                {description}
              </p>
            ) : null}
            {children ? (
              <div className="hero-rise mt-8" style={rise(210)}>
                {children}
              </div>
            ) : null}
          </div>
          {aside ? (
            <div className="hero-rise lg:col-span-5" style={rise(180)}>
              {aside}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
