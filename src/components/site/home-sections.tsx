import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/site/reveal';
import { CopyEmailButton } from '@/components/site/copy-email-button';
import { buttonClass } from '@/components/ui/button';
import { formatMonth } from '@/lib/utils';

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-site-ink2">
      <span className="h-px w-7 bg-site-accent" aria-hidden="true" />
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Experience: independent products vs professional roles              */
/* ------------------------------------------------------------------ */

export type JourneyItem = {
  id: string;
  kind: string;
  role: string;
  organization: string;
  startDate: string;
  endDate: string | null;
  summary: string;
  highlights?: string[];
  url: string | null;
};

export function durationLabel(start: string, end: string | null): string {
  const [sy, sm] = start.split('-').map(Number);
  const now = new Date();
  const endDate = end ? end.split('-').map(Number) : [now.getUTCFullYear(), now.getUTCMonth() + 1];
  const months = Math.max(1, (endDate[0] - sy) * 12 + (endDate[1] - sm) + 1);
  if (months < 12) return `${months} mo`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest === 0 ? `${years} yr` : `${years} yr ${rest} mo`;
}

export function periodLabel(item: Pick<JourneyItem, 'startDate' | 'endDate'>): string {
  const start = formatMonth(item.startDate);
  if (!item.endDate) return `${start} — Present`;
  return `${start} — ${formatMonth(item.endDate)}`;
}

export function JourneySplit({
  independent,
  employment,
  compact = false,
  heading = true,
}: {
  independent: JourneyItem[];
  employment: JourneyItem[];
  compact?: boolean;
  heading?: boolean;
}) {
  const list = independent.slice(0, compact ? 5 : undefined);
  return (
    <section id="experience" className="scroll-mt-20 border-b border-site-line">
      <div className="mx-auto w-full max-w-[1334px] px-5 py-12 sm:px-8 sm:py-16 lg:px-[52px]">
        {heading ? (
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <SectionLabel>Experience</SectionLabel>
            <h2 className="site-heading mt-4 text-[34px] leading-[1.08] text-site-ink sm:text-[42px]">
              Independent products and <span className="italic text-site-accent-2">professional roles</span>, kept apart.
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-site-ink2">
              Software I initiated and developed myself is listed separately from employment and organizational roles, so neither is mistaken for the other.
            </p>
          </div>
          <Link
            href="/experience"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-site-line px-4 py-2 text-[13px] font-semibold text-site-ink transition-colors hover:border-site-accent/60 hover:text-site-accent sm:self-auto"
          >
            Full experience <ArrowRight className="size-4" />
          </Link>
        </Reveal>
        ) : null}

        <div className={heading ? 'mt-12 grid gap-12 lg:grid-cols-12 lg:gap-14' : 'grid gap-12 lg:grid-cols-12 lg:gap-14'}>
          <Reveal className="lg:col-span-7">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">Independent Products</h3>
            <p className="mt-2 text-sm text-site-muted">Software I personally initiated, designed and developed.</p>
            {list.length > 0 ? (
              <ol className="mt-6 border-t border-site-line">
                {list.map((item, i) => (
                  <Reveal key={item.id} as="li" delay={Math.min(i * 0.05, 0.2)} className="border-b border-site-line py-6">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                      <h4 className="text-[16px] font-semibold leading-snug text-site-ink">{item.role}</h4>
                      <p className="shrink-0 font-mono text-[11.5px] text-site-muted">
                        {periodLabel(item)} <span className="text-site-line">·</span> {durationLabel(item.startDate, item.endDate)}
                      </p>
                    </div>
                    <p className="mt-1 text-[13px] font-medium text-site-accent">{item.organization}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-site-ink2">{item.summary}</p>
                    {!compact && item.highlights && item.highlights.length > 0 ? (
                      <ul className="mt-4 space-y-2 border-l border-site-line pl-4">
                        {item.highlights.map((h, j) => (
                          <li key={j} className="text-[13.5px] leading-[1.65] text-site-ink2">{h}</li>
                        ))}
                      </ul>
                    ) : null}
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-site-ink2 transition-colors hover:text-site-accent"
                      >
                        View repository <ArrowUpRight className="size-3.5" />
                      </a>
                    ) : null}
                  </Reveal>
                ))}
              </ol>
            ) : (
              <p className="mt-6 border-t border-site-line pt-6 text-sm text-site-muted">No independent products are published yet.</p>
            )}
          </Reveal>

          <Reveal className="lg:col-span-5" delay={0.08}>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">Professional Experience</h3>
            <p className="mt-2 text-sm text-site-muted">Employment and organizational roles.</p>
            {employment.length > 0 ? (
              <ol className="mt-6 border-t border-site-line">
                {employment.map((item, i) => (
                  <Reveal key={item.id} as="li" delay={Math.min(i * 0.05, 0.2)} className="border-b border-site-line py-6">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                      <h4 className="text-[16px] font-semibold leading-snug text-site-ink">{item.role}</h4>
                      <p className="shrink-0 font-mono text-[11.5px] text-site-muted">{periodLabel(item)}</p>
                    </div>
                    <p className="mt-1 text-[13px] font-medium text-site-accent">{item.organization}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-site-ink2">{item.summary}</p>
                    {item.highlights && item.highlights.length > 0 ? (
                      <ul className="mt-4 space-y-2 border-l border-site-line pl-4">
                        {item.highlights.map((h, j) => (
                          <li key={j} className="text-[13.5px] leading-[1.65] text-site-ink2">{h}</li>
                        ))}
                      </ul>
                    ) : null}
                  </Reveal>
                ))}
              </ol>
            ) : (
              <div className="mt-6 rounded-2xl border border-[#1c1b19]/10 bg-white p-5 shadow-[0_26px_60px_-46px_rgba(40,32,20,0.5)]">
                <p className="text-sm font-medium text-site-ink">No employment or organizational roles are published yet.</p>
                <p className="mt-2 text-[13px] leading-relaxed text-site-ink2">
                  This column is reserved for verified employment and organizational roles. Until one is added, only the independent products on the left are listed.
                </p>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Contact band                                                        */
/* ------------------------------------------------------------------ */

export function ContactBand({
  email,
  phone,
  location,
}: {
  email?: string | null;
  phone?: string | null;
  location?: string | null;
}) {
  return (
    <section id="contact" className="scroll-mt-20 border-b border-site-line bg-site-bg-soft">
      <div className="mx-auto grid w-full max-w-[1334px] gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-12 lg:items-end lg:gap-10 lg:px-[52px]">
        <Reveal className="lg:col-span-7">
          <SectionLabel>Contact</SectionLabel>
          <h2 className="site-heading mt-4 text-[34px] leading-[1.06] text-site-ink sm:text-[46px]">
            Have a project in mind? <span className="italic text-site-accent-2">Let’s build it properly.</span>
          </h2>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-site-ink2">
            Tell me what you need shipped — a web platform, an Android app or the API behind both. I reply to every message.
          </p>
        </Reveal>
        <Reveal className="lg:col-span-5 lg:justify-self-end" delay={0.08}>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/contact" className={buttonClass('accent', 'lg', 'h-12 rounded-full px-6 text-[14.5px]')}>
              Contact me <ArrowRight className="size-4" />
            </Link>
            {email ? <CopyEmailButton email={email} variant="panel" className="h-12 rounded-full px-5 text-[14px]" /> : null}
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-site-muted">
            {[email, phone, location].filter(Boolean).join(' · ')}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
