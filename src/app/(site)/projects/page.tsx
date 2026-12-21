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
        title="Case studies and every public repository"
        description="Curated projects come first — each with features, architecture and verified links. Below them is the live GitHub repository index, synced through the GitHub REST API."
      >
        <div className="flex flex-wrap gap-3">
          <a href="#case-studies" className={buttonClass('default', 'default', 'bg-white text-navy-900 hover:bg-brand-50')}>
            Case studies <ArrowRight className="size-4" />
          </a>
          <a href="#repositories" className={buttonClass('outlineLight', 'default')}>
            Repository index
          </a>
        </div>
      </PageHero>

      <section id="case-studies" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-14 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">Curated work</p>
            <h2 className="mt-1.5 text-[24px] font-bold tracking-[-0.02em] text-ink sm:text-[28px]">{projects.length} detailed case studies</h2>
          </div>
        </div>
        {projects.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line-strong bg-white/60 px-6 py-12 text-center text-sm text-muted">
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

      <section id="repositories" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-16 sm:px-6 sm:pt-20">
        <Reveal className="mb-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">GitHub integration</p>
            <h2 className="mt-1.5 text-[24px] font-bold tracking-[-0.02em] text-ink sm:text-[28px]">All public repositories</h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
              Names, descriptions, languages and update dates are retrieved from GitHub and cached in PostgreSQL. Nothing here is typed by hand.
            </p>
          </div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs text-muted shadow-card">
            <RefreshCw className="size-3.5 text-brand-600" />
            {profile?.syncedAt ? `Last synced ${relativeTime(profile.syncedAt)}` : 'Not synced yet'}
          </p>
        </Reveal>

        <RepoExplorer repos={publicRepos} />

        {profileRepo ? (
          <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-line bg-navy-950 px-5 py-4 text-white sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-sm font-semibold">{profileRepo.fullName}</p>
              <p className="mt-0.5 text-sm text-white/65">Profile README that lists every system with its links — {profileRepo.description || 'GitHub profile repository'}.</p>
            </div>
            <Link href="/about" className={buttonClass('default', 'sm', 'bg-white text-navy-900 hover:bg-brand-50')}>
              About me <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : null}
      </section>
    </>
  );
}
