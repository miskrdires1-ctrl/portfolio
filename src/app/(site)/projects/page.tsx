import type { Metadata } from 'next';
import { RefreshCw } from 'lucide-react';
import { PageHero, SectionLabel } from '@/components/site/section';
import { ProjectCard } from '@/components/site/project-card';
import { RepoExplorer } from '@/components/site/repo-explorer';
import { Reveal, Stagger, StaggerItem } from '@/components/site/reveal';
import { getProfile, getPublishedProjects, getRepoRows } from '@/lib/queries';
import { relativeTime } from '@/lib/utils';
import { ogImage } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Work — case studies and repositories',
  description: 'Case studies with real screenshots, architecture, contribution and live links — followed by every public GitHub repository, synced from GitHub.',
  alternates: { canonical: '/projects' },
  openGraph: { images: [ogImage], title: 'Work — case studies and repositories', url: '/projects' },
};

export default async function ProjectsPage() {
  const [projects, repos, profile] = await Promise.all([getPublishedProjects(), getRepoRows(), getProfile()]);
  const publicRepos = repos.filter((r) => !r.isProfile);
  const profileRepo = repos.find((r) => r.isProfile);
  const withShots = projects.filter((p) => p.screenshotUrl);
  const withoutShots = projects.filter((p) => !p.screenshotUrl);

  return (
    <>
      <PageHero
        eyebrow="Work"
        title={
          <>
            Case studies, <span className="italic text-site-accent-2">documented end to end.</span>
          </>
        }
        description="Each case study shows the real product, the architecture behind it, what I built and where to find the code. Below them is every public repository, synced from the GitHub API."
      />

      <section id="case-studies" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 pt-14 sm:px-6 sm:pt-16">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <SectionLabel>Case studies</SectionLabel>
            <h2 className="site-heading mt-4 text-[28px] leading-[1.1] text-site-ink sm:text-[34px]">{projects.length} projects, each with its own record</h2>
          </div>
          <p className="text-sm text-site-muted">
            <span className="font-mono text-site-ink2">{withShots.length}</span> with screenshots ·{' '}
            <span className="font-mono text-site-ink2">{withoutShots.length}</span> without
          </p>
        </div>

        {projects.length === 0 ? (
          <p className="mt-8 rounded-lg border border-dashed border-site-line px-6 py-12 text-center text-sm text-site-muted">No case studies are published yet.</p>
        ) : (
          <Stagger className="mt-9 grid gap-x-8 gap-y-12 md:grid-cols-2">
            {projects.map((p) => (
              <StaggerItem key={p.slug} className="h-full">
                <ProjectCard project={p} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </section>

      <section id="repositories" className="mt-20 border-t border-site-line bg-site-bg-soft">
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 sm:py-16">
          <Reveal className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-[62ch]">
              <SectionLabel>Repositories</SectionLabel>
              <h2 className="site-heading mt-4 text-[28px] leading-[1.1] text-site-ink sm:text-[34px]">All public repositories</h2>
              <p className="mt-3.5 text-[15.5px] leading-[1.7] text-site-ink2">
                Names, descriptions, languages and update dates are retrieved from GitHub and cached in PostgreSQL. Nothing here is typed by hand.
              </p>
            </div>
            <p className="inline-flex items-center gap-2 rounded-full border border-site-line px-3.5 py-2 text-xs text-site-muted">
              <RefreshCw className="size-3.5 text-site-accent" aria-hidden="true" />
              {profile?.syncedAt ? `Last synced ${relativeTime(profile.syncedAt)}` : 'Not synced yet'}
            </p>
          </Reveal>

          <RepoExplorer repos={publicRepos} />

          {profileRepo ? (
            <p className="mt-8 border-t border-site-line pt-6 text-sm leading-relaxed text-site-ink2">
              <span className="font-mono font-semibold text-site-ink">{profileRepo.fullName}</span> is the GitHub profile README that lists every system with its links
              {profileRepo.description ? ` — ${profileRepo.description}` : ''}.
            </p>
          ) : null}
        </div>
      </section>
    </>
  );
}
