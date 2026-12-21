import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, CheckCircle2, FolderGit2 } from 'lucide-react';
import { PageHero } from '@/components/site/section';
import { Reveal } from '@/components/site/reveal';
import { buttonClass } from '@/components/ui/button';
import { getExperienceItems, getRepoRows } from '@/lib/queries';
import { formatDate, formatMonth, relativeTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Experience',
  description: 'Professional work history — systems designed, built and shipped, with the repositories that prove it.',
  alternates: { canonical: '/experience' },
};

function durationLabel(start: string, end: string | null): string {
  const [sy, sm] = start.split('-').map(Number);
  const endDate = end ? end.split('-').map(Number) : [new Date().getUTCFullYear(), new Date().getUTCMonth() + 1];
  const months = Math.max(1, (endDate[0] - sy) * 12 + (endDate[1] - sm) + (end ? 0 : 0));
  if (months < 12) return `${months} mo`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest === 0 ? `${years} yr` : `${years} yr ${rest} mo`;
}

export default async function ExperiencePage() {
  const [items, repos] = await Promise.all([getExperienceItems(), getRepoRows()]);
  const timeline = repos.filter((r) => !r.isProfile && r.pushedAt).slice(0, 8);

  return (
    <>
      <PageHero
        eyebrow="Experience"
        title="Work history, backed by shipped code"
        description="A timeline of the engagements and builds behind this portfolio. Each entry links to the public work it produced — repositories, releases and live applications."
      />

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-strong bg-white/70 px-6 py-14 text-center">
            <BriefcaseBusiness className="mx-auto size-8 text-faint" />
            <p className="mt-3 text-base font-semibold text-ink">No experience entries published yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted">
              Work history is maintained from the admin dashboard. Nothing is invented here — entries appear once they are added.
            </p>
            <Link href="/admin" className={buttonClass('default', 'default', 'mt-5')}>
              Manage experience
            </Link>
          </div>
        ) : (
          <ol className="relative space-y-5 border-l-2 border-line pl-5 sm:pl-8">
            {items.map((item, i) => (
              <Reveal key={item.id} as="li" delay={Math.min(i * 0.04, 0.2)} className="relative">
                <span className="absolute -left-[27px] top-6 grid size-4 place-items-center rounded-full border-2 border-white bg-brand-600 shadow sm:-left-[39px]" aria-hidden="true" />
                <article className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h2 className="text-lg font-bold tracking-[-0.015em] text-ink">{item.role}</h2>
                      <p className="mt-0.5 text-sm font-semibold text-brand-700">
                        {item.organization}
                        {item.location ? <span className="font-normal text-muted"> · {item.location}</span> : null}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-ink-soft">
                        <CalendarDays className="size-3.5" />
                        {formatMonth(item.startDate)} — {formatMonth(item.endDate)}
                      </span>
                      <span className="font-mono text-[11px] text-faint">{durationLabel(item.startDate, item.endDate)}</span>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{item.summary}</p>
                  {item.highlights.length > 0 ? (
                    <ul className="mt-4 grid gap-2">
                      {item.highlights.map((h, j) => (
                        <li key={j} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-positive-500" aria-hidden="true" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800">
                      View work <ArrowUpRight className="size-4" />
                    </a>
                  ) : null}
                </article>
              </Reveal>
            ))}
          </ol>
        )}

        {timeline.length > 0 ? (
          <div className="mt-14">
            <div className="mb-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">Building in public</p>
              <h2 className="mt-1.5 text-[24px] font-bold tracking-[-0.02em] text-ink">Recent repository activity</h2>
              <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">The latest push dates straight from the GitHub sync — the most objective record of what is being worked on.</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {timeline.map((repo) => (
                <li key={repo.fullName}>
                  <a href={repo.htmlUrl} target="_blank" rel="noreferrer" className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3.5 shadow-card transition-colors hover:border-line-strong">
                    <span className="flex min-w-0 items-center gap-3">
                      <FolderGit2 className="size-4 shrink-0 text-muted" />
                      <span className="min-w-0">
                        <span className="block truncate font-mono text-sm font-semibold text-ink group-hover:text-brand-700">{repo.name}</span>
                        <span className="block truncate text-xs text-muted">{repo.description || 'Public repository'}</span>
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-xs text-muted">
                      <span className="block font-medium text-ink-soft">{formatDate(repo.pushedAt, { day: false })}</span>
                      <span>{relativeTime(repo.pushedAt)}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </>
  );
}
