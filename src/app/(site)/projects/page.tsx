import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, RefreshCw } from 'lucide-react';
import { ProjectsExplorer } from '@/components/site/projects-explorer';
import { RepoExplorer } from '@/components/site/repo-explorer';
import { Reveal } from '@/components/site/reveal';
import { getProfile, getPublishedProjects, getRepoRows } from '@/lib/queries';
import { buildProjectCatalog } from '@/lib/project-catalog';
import { relativeTime } from '@/lib/utils';
import { ogImage } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Projects & Case Studies',
  description:
    'Web platforms, Android applications, and enterprise digital systems designed with clean architecture — each with its own interactive architecture diagram and live links.',
  alternates: { canonical: '/projects' },
  openGraph: {
    images: [ogImage],
    title: 'Projects & Case Studies',
    description: 'Web platforms, Android applications, and enterprise digital systems designed with clean architecture.',
    url: '/projects',
  },
};

export default async function ProjectsPage() {
  const [projects, repos, profile] = await Promise.all([getPublishedProjects(), getRepoRows(), getProfile()]);
  const items = buildProjectCatalog(projects);
  const publicRepos = repos.filter((r) => !r.isProfile);
  const profileRepo = repos.find((r) => r.isProfile);

  return (
    <div className="pf-ivory min-h-[calc(100vh-72px)] lg:min-h-[calc(100vh-92px)]">
      <div className="mx-auto max-w-[1240px] px-4 pb-16 pt-7 sm:px-6 sm:pt-9">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#7a756c]">
            <li>
              <Link href="/" className="transition-colors hover:text-[#141518]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li aria-current="page" className="text-[#1c1b19]">
              Projects
            </li>
          </ol>
        </nav>

        <header className="mt-4">
          <h1 className="hero-serif text-[38px] leading-[1.03] text-[#141518] sm:text-[46px] lg:text-[52px]">Projects &amp; Case Studies</h1>
          <p className="mt-3 max-w-[64ch] text-[15px] leading-[1.7] text-[#4a473f]">
            Web platforms, Android applications, and enterprise digital systems designed with clean architecture.
          </p>
        </header>

        <section id="case-studies" className="mt-6 scroll-mt-24" aria-label="Project catalogue">
          {items.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[rgba(28,27,25,0.18)] bg-white/60 px-6 py-12 text-center text-sm text-[#7a756c]">
              No projects are published yet.
            </p>
          ) : (
            <ProjectsExplorer items={items} />
          )}
        </section>
      </div>

      <section id="repositories" className="border-t border-[rgba(28,27,25,0.1)] bg-[#f1ede4]">
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 sm:py-16">
          <Reveal className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-[62ch]">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8a6a45]">Repositories</p>
              <h2 className="hero-serif mt-2 text-[28px] leading-[1.08] text-[#141518] sm:text-[36px]">All public repositories</h2>
              <p className="mt-3 text-[15px] leading-[1.7] text-[#4a473f]">
                Names, descriptions, languages and update dates are retrieved from GitHub and cached in PostgreSQL. Nothing here is typed by hand.
              </p>
            </div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[rgba(28,27,25,0.14)] bg-white/70 px-3.5 py-2 text-xs text-[#4a473f]">
              <RefreshCw className="size-3.5 text-[#a27e55]" aria-hidden="true" />
              {profile?.syncedAt ? `Last synced ${relativeTime(profile.syncedAt)}` : 'Not synced yet'}
            </p>
          </Reveal>

          <RepoExplorer repos={publicRepos} />

          {profileRepo ? (
            <p className="mt-8 border-t border-[rgba(28,27,25,0.1)] pt-6 text-sm leading-relaxed text-[#4a473f]">
              <span className="font-mono font-semibold text-[#141518]">{profileRepo.fullName}</span> is the GitHub profile README that lists every system with its links
              {profileRepo.description ? ` — ${profileRepo.description}` : ''}.
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
