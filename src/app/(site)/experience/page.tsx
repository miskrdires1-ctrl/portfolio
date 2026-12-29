import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { CONTAINER, PageHero, SectionLabel } from '@/components/site/section';
import { Reveal } from '@/components/site/reveal';
import { ContactBand, JourneySplit, type JourneyItem } from '@/components/site/home-sections';
import { getExperienceItems, getRepoRows } from '@/lib/queries';
import { getSettings } from '@/lib/settings';
import { formatDate, relativeTime } from '@/lib/utils';
import { ogImage } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Experience — independent products and professional roles',
  description: 'Independent products I initiated and developed, kept separate from employment and organizational roles — each entry linked to the public work it produced.',
  alternates: { canonical: '/experience' },
  openGraph: { images: [ogImage], title: 'Experience — independent products and professional roles', url: '/experience' },
};

export default async function ExperiencePage() {
  const [items, repos, settings] = await Promise.all([getExperienceItems(), getRepoRows(), getSettings()]);
  const journey: JourneyItem[] = items.map((e) => ({
    id: e.id,
    kind: e.kind,
    role: e.role,
    organization: e.organization,
    startDate: e.startDate,
    endDate: e.endDate,
    summary: e.summary,
    highlights: e.highlights,
    url: e.url,
  }));
  const independent = journey.filter((j) => j.kind !== 'employment');
  const employment = journey.filter((j) => j.kind === 'employment');
  const timeline = repos.filter((r) => !r.isProfile && r.pushedAt).slice(0, 10);

  return (
    <div className="pf-ivory min-h-[calc(100vh-72px)] lg:min-h-[calc(100vh-92px)]">
      <PageHero
        eyebrow="Experience"
        title={
          <>
            Independent products and <span className="italic text-site-accent-2">professional roles</span>, kept apart.
          </>
        }
        description={
          items.length > 0
            ? `${independent.length} independent product${independent.length === 1 ? '' : 's'} and ${employment.length} professional role${employment.length === 1 ? '' : 's'} are listed below. Entries are never mixed, and each date and title comes from the stored record rather than an estimate.`
            : 'Software I initiated and developed myself is listed separately from employment and organizational roles.'
        }
      />

      {items.length === 0 ? (
        <section className={`${CONTAINER} py-14 sm:py-16`}>
          <Reveal className="rounded-2xl border border-dashed border-site-line px-6 py-14 text-center">
            <p className="text-base font-semibold text-site-ink">No experience entries published yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-site-muted">Experience is maintained from the admin dashboard. Nothing is invented here — entries appear once they are added.</p>
          </Reveal>
        </section>
      ) : (
        <JourneySplit independent={independent} employment={employment} heading={false} />
      )}

      {timeline.length > 0 ? (
        <section className="border-b border-site-line">
          <div className={`${CONTAINER} py-12 sm:py-16`}>
            <Reveal className="max-w-[62ch]">
              <SectionLabel>Building in public</SectionLabel>
              <h2 className="site-heading mt-4 text-[28px] leading-[1.1] text-site-ink sm:text-[34px]">Recent repository activity</h2>
              <p className="mt-3.5 text-[15.5px] leading-[1.7] text-site-ink2">
                The latest push dates straight from the GitHub sync — the most objective record of what is being worked on.
              </p>
            </Reveal>
            <ul className="mt-8 border-t border-site-line">
              {timeline.map((repo, i) => (
                <Reveal key={repo.fullName} as="li" delay={Math.min(i * 0.04, 0.2)} className="border-b border-site-line2">
                  <a
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group -mx-4 grid gap-2 rounded-xl px-4 py-4 transition-colors duration-200 hover:bg-white/70 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                  >
                    <span className="font-mono text-[13.5px] font-semibold text-site-ink transition-colors group-hover:text-site-accent sm:col-span-4">{repo.fullName}</span>
                    <span className="truncate text-[13.5px] text-site-muted sm:col-span-5">{repo.description || 'Public repository'}</span>
                    <span className="text-[12px] text-site-muted sm:col-span-3 sm:text-right">
                      <span className="font-medium text-site-ink2">{formatDate(repo.pushedAt, { day: false })}</span> · {relativeTime(repo.pushedAt)}
                    </span>
                  </a>
                </Reveal>
              ))}
            </ul>
            <p className="mt-6 inline-flex items-center gap-1.5 text-[13px] text-site-muted">
              Every public repository is listed on the{' '}
              <a href="/projects#repositories" className="font-medium text-site-accent underline decoration-site-accent/40 underline-offset-4 hover:text-site-ink">
                work page
              </a>
              . <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </p>
          </div>
        </section>
      ) : null}

      <ContactBand email={settings.contact_email} phone={settings.phone} location={settings.location} />
    </div>
  );
}
