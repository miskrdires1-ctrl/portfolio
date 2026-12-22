import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { PageHero } from '@/components/site/section';
import { ProjectCard } from '@/components/site/project-card';
import { RepoExplorer } from '@/components/site/repo-explorer';
import { Reveal, Stagger, StaggerItem } from '@/components/site/reveal';
import { buttonClass } from '@/components/ui/button';
import { getProfile, getPublishedProjects, getRepoRows } from '@/lib/queries';
import { relativeTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Curated case studies and every public GitHub repository — features, architecture, live links and Android APKs.',
  alternates: { canonical: '/projects' },
};

export default async function ProjectsPage() {
  const [projects, repos, profile] = await Promise.all([getPublishedProjects(), getRepoRows(), getProfile()]);
  const publicRepos = repos.filter((r) => !r.isProfile);
  const profileRepo = repos.find((r) => r.isProfile);

  return (
    <>
      <PageHero
        eyebrow="Projects"
        title={
          <>
            Case studies and <span className="italic text-site-accent">every</span> public repository
          </>
        }
        description="Curated projects come first — each with features, architecture and verified links. Below them is the live GitHub repository index, synced through the GitHub REST API."
      >
        <div className="flex flex-wrap gap-3">
          <a href="#case-studies" className={buttonClass('accent', 'default')}>
            Case studies <ArrowRight className="size-4" />
          </a>
          <a href="#repositories" className={buttonClass('panel', 'default')}>
            Repository index
          </a>
        </div>
      </PageHero>

      <section id="case-studies" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 pt-14 sm:px-6">
        <div className="mb-7">
          <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">
            <span className="h-px w-6 bg-site-accent/70" aria-hidden="true" /> Curated work
          </p>
          <h2 className="site-heading mt-3 text-[26px] leading-tight text-site-ink sm:text-[32px]">{projects.length} detailed case studies</h2>
        </div>
        {projects.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-site-line bg-site-panel/50 px-6 py-12 text-center text-sm text-site-muted">
            No case studies are published yet.
          </p>
        ) : (
          <Stagger className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((p) => (
              <StaggerItem key={p.slug} className="h-full">
                <ProjectCard project={p} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </section>

      <section id="repositories" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 pt-16 sm:px-6 sm:pt-20">
        <Reveal className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">
              <span className="h-px w-6 bg-site-accent/70" aria-hidden="true" /> GitHub integration
            </p>
            <h2 className="site-heading mt-3 text-[26px] leading-tight text-site-ink sm:text-[32px]">All public repositories</h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-site-ink2">
              Names, descriptions, languages and update dates are retrieved from GitHub and cached in PostgreSQL. Nothing here is typed by hand.
            </p>
          </div>
          <p className="inline-flex items-center gap-2 rounded-full border border-site-line bg-site-panel px-3.5 py-2 text-xs text-site-muted">
            <RefreshCw className="size-3.5 text-site-accent" />
            {profile?.syncedAt ? `Last synced ${relativeTime(profile.syncedAt)}` : 'Not synced yet'}
          </p>
        </Reveal>

        <RepoExplorer repos={publicRepos} />

        {profileRepo ? (
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-site-accent/30 bg-site-accent-soft px-5 py-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-sm font-semibold text-site-ink">{profileRepo.fullName}</p>
              <p className="mt-1 text-sm text-site-ink2">Profile README that lists every system with its links — {profileRepo.description || 'GitHub profile repository'}.</p>
            </div>
            <Link href="/about" className={buttonClass('accent', 'default', 'shrink-0')}>
              About me <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : null}
      </section>
    </>
  );
}
