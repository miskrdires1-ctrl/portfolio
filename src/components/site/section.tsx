import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/site/reveal';
import { cn } from '@/lib/utils';

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <Reveal className={cn('mb-9 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end', className)}>
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">
          <span className="h-px w-6 bg-site-accent/70" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className="site-heading mt-3 text-[28px] leading-[1.12] text-site-ink sm:text-[36px]">{title}</h2>
        {description ? <p className="mt-3 text-[15px] leading-relaxed text-site-ink2">{description}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-site-line bg-site-panel px-4 py-2 text-[13px] font-semibold text-site-accent transition-colors hover:border-site-accent/60 hover:bg-site-accent-soft"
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
  title: ReactNode;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-site-line/60">
      <div className="site-grid absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="site-glow absolute -top-24 left-1/2 h-72 w-[680px] -translate-x-1/2 rounded-full opacity-60 blur-2xl" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1240px] px-4 pb-14 pt-14 sm:px-6 sm:pb-16 sm:pt-20">
        <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">
          <span className="h-px w-6 bg-site-accent/70" aria-hidden="true" />
          {eyebrow}
        </p>
        <h1 className="site-heading mt-4 max-w-3xl text-[36px] leading-[1.08] text-site-ink sm:text-[50px]">{title}</h1>
        {description ? <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-site-ink2">{description}</p> : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}

export function StatTile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'light' | 'dark';
}) {
  return (
    <div className="rounded-2xl border border-site-line bg-site-panel/80 px-4 py-4 backdrop-blur transition-colors hover:border-site-accent/40">
      <p className="site-heading tabular text-[28px] leading-none text-site-accent">{value}</p>
      <p className="mt-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-site-ink">{label}</p>
      {hint ? <p className="mt-1 text-xs leading-relaxed text-site-muted">{hint}</p> : null}
    </div>
  );
}
