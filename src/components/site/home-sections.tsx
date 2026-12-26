import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/site/reveal';
import { CopyEmailButton } from '@/components/site/copy-email-button';
import { buttonClass } from '@/components/ui/button';
import type { AppEntry } from '@/lib/apps';
import { formatBytes, formatDate, formatMonth } from '@/lib/utils';

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-site-ink2">
      <span className="h-px w-7 bg-site-accent" aria-hidden="true" />
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Selected work                                                       */
/* ------------------------------------------------------------------ */

export type WorkItem = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  category: string;
  year: number | null;
  status: string;
  role: string | null;
  techStack: string[];
  screenshotUrl: string | null;
  screenshotCaption: string | null;
  repoUrl: string | null;
  liveUrl: string | null;
  liveLabel: string | null;
  apkCount: number;
};

export type WorkIndexRow = {
  slug: string;
  title: string;
  category: string;
  year: number | null;
  techStack: string[];
  status: string;
};

export function SelectedWork({ works, more }: { works: WorkItem[]; more: WorkIndexRow[] }) {
  if (works.length === 0) return null;
  return (
    <section id="work" className="scroll-mt-20 border-b border-site-line">
      <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-6 sm:py-24">
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <SectionLabel>Selected Work</SectionLabel>
            <h2 className="site-heading mt-4 text-[34px] leading-[1.08] text-site-ink sm:text-[46px]">
              Selected case studies, <span className="italic text-site-accent-2">documented end to end.</span>
            </h2>
            <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-site-ink2">
              Real deployments, real repositories and screenshots taken from the running products — architecture, contribution and stack for each.
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-site-line px-4 py-2 text-[13px] font-semibold text-site-ink transition-colors hover:border-site-accent/60 hover:text-site-accent sm:self-auto"
          >
            All case studies <ArrowRight className="size-4" />
          </Link>
        </Reveal>

        <div className="mt-14 space-y-16 sm:space-y-24">
          {works.map((w, i) => (
            <Reveal key={w.slug}>
              <article className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
                <div className={`lg:col-span-7 ${i % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <Link
                    href={`/projects/${w.slug}`}
                    className="group block overflow-hidden rounded-lg border border-site-line bg-site-panel transition-colors hover:border-site-accent/50"
                    aria-label={`${w.title} — open case study`}
                  >
                    {w.screenshotUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={w.screenshotUrl}
                        alt={`${w.title} — application screenshot`}
                        width={1280}
                        height={800}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                      />
                    ) : (
                      <div className="flex aspect-[16/10] w-full items-end bg-site-bg-soft p-6">
                        <span className="site-heading text-[26px] leading-tight text-site-ink2">{w.title}</span>
                      </div>
                    )}
                  </Link>
                  {w.screenshotCaption ? (
                    <p className="mt-2.5 text-[12.5px] text-site-muted">{w.screenshotCaption}</p>
                  ) : null}
                </div>

                <div className={`lg:col-span-5 ${i % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-site-accent">
                    <span>{w.category}</span>
                    {w.year ? (
                      <>
                        <span className="text-site-muted" aria-hidden="true">
                          /
                        </span>
                        <span className="text-site-ink2">{w.year}</span>
                      </>
                    ) : null}
                    <span className="text-site-muted" aria-hidden="true">
                      /
                    </span>
                    <span className="text-site-ink2">{w.status}</span>
                  </p>
                  <h3 className="site-heading mt-3 text-[28px] leading-[1.12] text-site-ink sm:text-[36px]">
                    <Link href={`/projects/${w.slug}`} className="transition-colors hover:text-site-accent-2">
                      {w.title}
                    </Link>
                  </h3>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-site-ink2">{w.tagline}</p>

                  <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-site-line pt-5 text-sm">
                    <div>
                      <dt className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-site-muted">Role</dt>
                      <dd className="mt-1 text-site-ink">{w.role || 'Full-stack developer'}</dd>
                    </div>
                    <div>
                      <dt className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-site-muted">Stack</dt>
                      <dd className="mt-1 line-clamp-2 text-site-ink">{w.techStack.slice(0, 4).join(', ')}</dd>
                    </div>
                  </dl>

                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <Link
                      href={`/projects/${w.slug}`}
                      className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-site-accent transition-colors hover:text-site-ink"
                    >
                      Read case study <ArrowRight className="size-4" />
                    </Link>
                    {w.liveUrl ? (
                      <a
                        href={w.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-site-ink2 transition-colors hover:text-site-ink"
                      >
                        {w.liveLabel || 'Live app'} <ArrowUpRight className="size-3.5" />
                      </a>
                    ) : null}
                    {w.repoUrl ? (
                      <a
                        href={w.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-site-ink2 transition-colors hover:text-site-ink"
                      >
                        Source on GitHub <ArrowUpRight className="size-3.5" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {more.length > 0 ? (
          <Reveal className="mt-20">
            <div className="flex items-end justify-between gap-4 border-b border-site-line pb-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-site-ink2">More work</h3>
              <span className="text-xs text-site-muted">{more.length} more case studies</span>
            </div>
            <ul className="divide-y divide-site-line2">
              {more.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/projects/${p.slug}`}
                    className="group grid grid-cols-12 items-baseline gap-3 py-4 transition-colors hover:bg-site-panel/60 sm:gap-4 sm:px-2"
                  >
                    <span className="col-span-12 text-[15.5px] font-semibold text-site-ink group-hover:text-site-accent-2 sm:col-span-5">
                      {p.title}
                    </span>
                    <span className="col-span-6 font-mono text-[12px] text-site-muted sm:col-span-3">
                      {p.category}
                      {p.year ? ` · ${p.year}` : ''}
                    </span>
                    <span className="col-span-4 hidden truncate font-mono text-[12px] text-site-muted sm:block">
                      {p.techStack.slice(0, 3).join(' · ')}
                    </span>
                    <span className="col-span-6 inline-flex items-center justify-end gap-1.5 text-[13px] font-semibold text-site-accent sm:col-span-4">
                      Case study <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Stack ledger                                                        */
/* ------------------------------------------------------------------ */

export type StackGroup = {
  name: string;
  items: string[];
  evidence: { slug: string; title: string }[];
};

export function StackLedger({ groups }: { groups: StackGroup[] }) {
  return (
    <section id="stack" className="scroll-mt-20 border-b border-site-line">
      <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-6 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-4">
            <SectionLabel>Capabilities</SectionLabel>
            <h2 className="site-heading mt-4 text-[34px] leading-[1.08] text-site-ink sm:text-[42px]">
              The stack, grouped by <span className="italic text-site-accent-2">where it sits.</span>
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-site-ink2">
              No badge walls. Each group lists only the technologies used in shipped work here, with links to the case studies where they appear.
            </p>
          </Reveal>

          <div className="lg:col-span-8">
            <ul className="border-t border-site-line">
              {groups.map((g, i) => (
                <Reveal key={g.name} as="li" delay={Math.min(i * 0.04, 0.16)} className="grid gap-3 border-b border-site-line py-6 sm:grid-cols-12 sm:gap-5">
                  <h3 className="site-heading text-[22px] leading-tight text-site-ink sm:col-span-3">{g.name}</h3>
                  <ul className="flex flex-wrap gap-x-3 gap-y-1.5 sm:col-span-5" aria-label={`${g.name} technologies`}>
                    {g.items.map((item, j) => (
                      <li key={item} className="inline-flex items-baseline gap-3 text-[15px] font-medium text-site-ink">
                        {j > 0 ? (
                          <span className="text-site-muted" aria-hidden="true">
                            ·
                          </span>
                        ) : null}
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="text-[13px] leading-relaxed text-site-muted sm:col-span-4">
                    {g.evidence.length > 0 ? (
                      <>
                        <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-site-muted">Demonstrated in</span>
                        <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                          {g.evidence.map((e) => (
                            <Link
                              key={e.slug}
                              href={`/projects/${e.slug}`}
                              className="font-medium text-site-accent underline decoration-site-line underline-offset-4 transition-colors hover:text-site-ink hover:decoration-site-accent"
                            >
                              {e.title.split(' — ')[0]}
                            </Link>
                          ))}
                        </span>
                      </>
                    ) : (
                      <span className="text-site-muted">See the repository index on the Projects page.</span>
                    )}
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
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

function periodLabel(item: Pick<JourneyItem, 'startDate' | 'endDate'>): string {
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
      <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-6 sm:py-24">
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
          <div className="lg:col-span-7">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">Independent Products</h3>
            <p className="mt-2 text-sm text-site-muted">Software I personally initiated, designed and developed.</p>
            {list.length > 0 ? (
              <ol className="mt-6 border-t border-site-line">
                {list.map((item) => (
                  <li key={item.id} className="border-b border-site-line py-6">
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
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-6 border-t border-site-line pt-6 text-sm text-site-muted">No independent products are published yet.</p>
            )}
          </div>

          <div className="lg:col-span-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">Professional Experience</h3>
            <p className="mt-2 text-sm text-site-muted">Employment and organizational roles.</p>
            {employment.length > 0 ? (
              <ol className="mt-6 border-t border-site-line">
                {employment.map((item) => (
                  <li key={item.id} className="border-b border-site-line py-6">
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
                  </li>
                ))}
              </ol>
            ) : (
              <div className="glass-panel mt-6 rounded-lg p-5">
                <p className="text-sm font-medium text-site-ink">No employment or organizational roles are published yet.</p>
                <p className="mt-2 text-[13px] leading-relaxed text-site-ink2">
                  This column is reserved for verified employment and organizational roles. Until one is added, only the independent products on the left are listed.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Credentials preview                                                 */
/* ------------------------------------------------------------------ */

export type CertPreview = {
  id: string;
  title: string;
  issuer: string;
  issuedAt: string | null;
  credentialId: string | null;
  credentialUrl: string | null;
  imageUrl: string | null;
};

export function CredentialsPreview({
  verified,
  otherCount,
  total,
}: {
  verified: CertPreview[];
  otherCount: number;
  total: number;
}) {
  if (total === 0) return null;
  return (
    <section id="credentials" className="scroll-mt-20 border-b border-site-line">
      <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-6 sm:py-24">
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <SectionLabel>Credentials</SectionLabel>
            <h2 className="site-heading mt-4 text-[34px] leading-[1.08] text-site-ink sm:text-[42px]">
              Certificates, with <span className="italic text-site-accent-2">primary sources.</span>
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-site-ink2">
              {verified.length} of {total} credentials carry a public verification link from the issuer. Awards and certificates without a verification
              link are kept separate in the archive{otherCount > 0 ? ` (${otherCount})` : ''}.
            </p>
          </div>
          <Link
            href="/certificates"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-site-line px-4 py-2 text-[13px] font-semibold text-site-ink transition-colors hover:border-site-accent/60 hover:text-site-accent sm:self-auto"
          >
            All credentials <ArrowRight className="size-4" />
          </Link>
        </Reveal>

        {verified.length > 0 ? (
          <ul className="mt-12 grid gap-px overflow-hidden rounded-lg border border-site-line bg-site-line sm:grid-cols-2 lg:grid-cols-3">
            {verified.slice(0, 3).map((c) => (
              <li key={c.id} className="bg-site-bg">
                <a
                  href={c.credentialUrl ?? undefined}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-full flex-col p-5 transition-colors hover:bg-site-panel"
                >
                  <div className="overflow-hidden rounded-md bg-[#f3f1ec]">
                    {c.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={c.imageUrl}
                        alt={`${c.title} — certificate issued by ${c.issuer}`}
                        width={800}
                        height={600}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/3] w-full object-contain"
                      />
                    ) : (
                      <div className="flex aspect-[4/3] items-center justify-center text-sm text-[#536b91]">Certificate image unavailable</div>
                    )}
                  </div>
                  <p className="mt-5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-ink2">{c.issuer}</p>
                  <h3 className="site-heading mt-2 text-[21px] leading-snug text-site-ink">{c.title}</h3>
                  <p className="mt-3 text-[12px] text-site-muted">
                    Issued {c.issuedAt ? formatDate(c.issuedAt, { day: false }) : 'date not stated'}
                    {c.credentialId ? <span className="block truncate font-mono text-[11px]">ID {c.credentialId}</span> : null}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[13px] font-semibold text-site-accent transition-colors group-hover:text-site-ink">
                    Verify credential <ArrowUpRight className="size-3.5" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}

        <p className="mt-5 text-[13px] text-site-muted">
          {otherCount > 0 ? `${otherCount} award${otherCount === 1 ? '' : 's'} and other certificate${otherCount === 1 ? '' : 's'} without a public verification link are listed in the archive. ` : ''}
          <Link href="/certificates" className="font-medium text-site-accent underline decoration-site-line underline-offset-4 hover:text-site-ink">
            Open the credential archive
          </Link>
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Android applications preview                                        */
/* ------------------------------------------------------------------ */

export function AppsPreview({ apps, totalApps, totalBuilds }: { apps: AppEntry[]; totalApps: number; totalBuilds: number }) {
  if (apps.length === 0) return null;
  return (
    <section id="android" className="scroll-mt-20 border-b border-site-line">
      <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-6 sm:py-24">
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <SectionLabel>Android</SectionLabel>
            <h2 className="site-heading mt-4 text-[34px] leading-[1.08] text-site-ink sm:text-[42px]">
              Applications, not just <span className="italic text-site-accent-2">APK files.</span>
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-site-ink2">
              {totalBuilds} published builds across {totalApps} Android applications. Each application has its own page with version history, sizes,
              SHA-256 checksums and download links.
            </p>
          </div>
          <Link
            href="/android"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-site-line px-4 py-2 text-[13px] font-semibold text-site-ink transition-colors hover:border-site-accent/60 hover:text-site-accent sm:self-auto"
          >
            All applications <ArrowRight className="size-4" />
          </Link>
        </Reveal>

        <ul className="mt-12 grid gap-px overflow-hidden rounded-lg border border-site-line bg-site-line sm:grid-cols-2">
          {apps.map((app) => (
            <li key={app.slug} className="bg-site-bg">
              <Link href={`/android/${app.slug}`} className="group flex h-full flex-col p-6 transition-colors hover:bg-site-panel sm:p-7">
                <p className="font-mono text-[11px] text-site-muted">
                  {app.packages.length > 1 ? `${app.packages.length} application IDs` : app.packages[0]}
                </p>
                <h3 className="site-heading mt-2 text-[25px] leading-tight text-site-ink transition-colors group-hover:text-site-accent-2">{app.name}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-site-ink2">{app.tagline}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-site-line2 pt-5 text-xs text-site-muted">
                  <span className="tabular">
                    {app.builds.length} build{app.builds.length === 1 ? '' : 's'}
                    {app.latest.versionName ? ` · latest v${app.latest.versionName}` : ''} · {formatBytes(app.latest.size)}
                    {app.latestDate ? ` · ${formatDate(app.latestDate, { day: false })}` : ''}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-site-accent">
                    View app <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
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
      <div className="mx-auto grid max-w-[1240px] gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-end lg:gap-10">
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
