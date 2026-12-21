import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Layers,
  Radio,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { ProjectCard } from '@/components/site/project-card';
import { GithubIcon } from '@/components/site/github-icon';
import { SectionHeading, StatTile } from '@/components/site/section';
import { Reveal, Stagger, StaggerItem } from '@/components/site/reveal';
import { ApkLibrary } from '@/components/site/apk-library';
import { buttonClass } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  getGithubLanguageSummary,
  getHomeStats,
  getProfile,
  getPublicApkRows,
  getPublishedProjects,
  getRepoRows,
  getSkillCategories,
} from '@/lib/queries';
import { getSettings } from '@/lib/settings';
import { siteUrl } from '@/lib/site';
import { formatBytes, languageColor, relativeTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [projects, stats, apkRows, repos, languages, categories, profile, settings] = await Promise.all([
    getPublishedProjects(),
    getHomeStats(),
    getPublicApkRows(),
    getRepoRows(),
    getGithubLanguageSummary(),
    getSkillCategories(),
    getProfile(),
    getSettings(),
  ]);

  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const showcase = featured.length > 0 ? featured : projects.slice(0, 4);
  const pinnedApks = [...apkRows]
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return new Date(b.builtAt ?? b.publishedAt ?? 0).getTime() - new Date(a.builtAt ?? a.publishedAt ?? 0).getTime();
    })
    .slice(0, 5);
  const repoPreview = repos.filter((r) => !r.isProfile).slice(0, 6);
  const totalLangBytes = languages.reduce((n, l) => n + l.bytes, 0) || 1;
  const liveSites = stats.liveSites.slice(0, 5);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'miskrdires1-ctrl',
      url: siteUrl,
      sameAs: [`https://github.com/${settings.github_username}`],
      knowsAbout: categories.flatMap((c) => c.skills.map((s) => s.name)).slice(0, 24),
      description: settings.site_tagline,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'miskrdires1-ctrl — Portfolio',
      url: siteUrl,
      description: settings.site_tagline,
      inLanguage: 'en',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/projects?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ---------------------------------------------------------------- Hero */}
      <section className="hero-glow relative overflow-hidden text-white">
        <div className="grid-lines absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-brand-200 backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                </span>
                Full-stack builder · Web, API &amp; Android
              </p>
              <h1 className="mt-5 text-[38px] font-bold leading-[1.05] tracking-[-0.035em] sm:text-[54px]">
                I design, build and ship{' '}
                <span className="bg-gradient-to-r from-brand-200 via-white to-emerald-200 bg-clip-text text-transparent">
                  complete software systems
                </span>{' '}
                — web, API and Android.
              </h1>
              <p className="mt-5 max-w-xl text-[16.5px] leading-relaxed text-white/72">
                School platforms, hospitality ERP, document intelligence and operations tooling. Every project below is public on
                GitHub — browse the code, open the deployed app, or download the APK.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/projects" className={buttonClass('default', 'lg', 'bg-white text-navy-900 hover:bg-brand-50 shadow-[0_18px_40px_-18px_rgba(255,255,255,0.55)]')}>
                  Explore projects <ArrowRight className="size-4" />
                </Link>
                <Link href="/android" className={buttonClass('outlineLight', 'lg')}>
                  <Smartphone className="size-4" /> Android APK library
                </Link>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-white/60">
                <a href={`https://github.com/${settings.github_username}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-white/80 hover:text-white">
                  <GithubIcon className="size-4" /> github.com/{settings.github_username}
                </a>
                <span className="inline-flex items-center gap-1.5">
                  <Terminal className="size-4" /> Next.js · NestJS · Prisma · Kotlin
                </span>
                {profile?.syncedAt ? <span>GitHub synced {relativeTime(profile.syncedAt)}</span> : null}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-4 shadow-navy backdrop-blur-md sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">
                    <Radio className="size-3.5 text-emerald-300" /> Live deployments
                  </p>
                  <Badge variant="dark">{liveSites.length} online</Badge>
                </div>
                <ul className="mt-4 space-y-2">
                  {liveSites.map((site) => (
                    <li key={site.slug}>
                      <a
                        href={site.liveUrl as string}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-navy-950/40 px-3.5 py-3 transition-colors hover:border-white/30 hover:bg-white/[0.08]"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-white">{site.title}</span>
                          <span className="block truncate font-mono text-[11px] text-white/45">{new URL(site.liveUrl as string).hostname}</span>
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-400/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-200 transition-colors group-hover:bg-emerald-400 group-hover:text-navy-950">
                          Open <ArrowUpRight className="size-3.5" />
                        </span>
                      </a>
                    </li>
                  ))}
                  {liveSites.length === 0 ? (
                    <li className="rounded-xl border border-dashed border-white/15 px-3.5 py-6 text-center text-sm text-white/55">
                      Live links appear here as soon as a project is published with a deployment URL.
                    </li>
                  ) : null}
                </ul>
                <p className="mt-3 text-[11.5px] leading-relaxed text-white/45">
                  These buttons open the real deployed applications — no screenshots pretending to be demos.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-3 sm:mt-14 lg:grid-cols-4">
            <StatTile tone="dark" label="Curated case studies" value={stats.projects} hint="with features & architecture" />
            <StatTile tone="dark" label="Public repositories" value={stats.repos} hint="synced from GitHub" />
            <StatTile tone="dark" label="APK files published" value={stats.apks} hint={`${formatBytes(apkRows.reduce((n, a) => n + a.size, 0))} of release assets`} />
            <StatTile tone="dark" label="Live applications" value={stats.liveProjects} hint="open in a new tab" />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- Featured work */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <SectionHeading
          eyebrow="Featured work"
          title="Systems that run real operations"
          description="Curated case studies with the problem, the architecture, the shipped features and links to the code and the live app."
          action={{ href: '/projects', label: 'All projects' }}
        />
        <Stagger className="grid gap-5 md:grid-cols-2">
          {showcase.map((project) => (
            <StaggerItem key={project.slug} className="h-full">
              <ProjectCard project={project} />
            </StaggerItem>
          ))}
        </Stagger>
        {showcase.length === 0 ? (
          <EmptyNote text="No projects are published yet. Sign in to the admin dashboard to add the first one." />
        ) : null}
      </section>

      {/* ------------------------------------------------------- Live deployments */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <SectionHeading
          eyebrow="Live links"
          title="Open the deployed applications"
          description="Every card opens the running product in a new tab. Each deployment is also linked from its repository homepage on GitHub."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {liveSites.map((site) => (
            <Reveal key={site.slug}>
              <a
                href={site.liveUrl as string}
                target="_blank"
                rel="noreferrer"
                className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition-all hover:-translate-y-1 hover:border-positive-500/40 hover:shadow-lift"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-positive-500/25 bg-positive-50 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-positive-700">
                    <span className="size-1.5 rounded-full bg-positive-500" /> Live
                  </span>
                  <ArrowUpRight className="size-4 text-faint transition-colors group-hover:text-positive-600" />
                </div>
                <h3 className="mt-3 text-lg font-semibold tracking-[-0.015em] text-ink">{site.title}</h3>
                <p className="mt-0.5 truncate font-mono text-xs text-muted">{site.liveUrl}</p>
                <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted">{site.liveNote || 'Open the deployed application.'}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 group-hover:text-brand-800">
                  Open live app <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
        {liveSites.length === 0 ? <EmptyNote text="No live applications are linked yet." /> : null}
      </section>

      {/* ------------------------------------------------------------ Android band */}
      <section className="mt-16 bg-navy-950 py-16 text-white sm:mt-20 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-300">Android APK library</p>
              <h2 className="mt-2 text-[26px] font-bold leading-tight tracking-[-0.025em] sm:text-[32px]">
                Real APKs, real versions, real sizes.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-white/65">
                {stats.apks} release assets across school attendance, campus management, hospitality and prototype apps — each with package
                id, version, build date, file size, SHA-256 and a direct GitHub download link.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-white/70">
                <li className="flex items-center gap-2.5">
                  <ShieldCheck className="size-4 text-emerald-300" /> SHA-256 recorded for every verified asset
                </li>
                <li className="flex items-center gap-2.5">
                  <Layers className="size-4 text-brand-300" /> Grouped by release train (StudentCore, Warka, YMS, SOA, SchoolLink…)
                </li>
                <li className="flex items-center gap-2.5">
                  <Download className="size-4 text-amber-300" /> Direct downloads from GitHub Releases
                </li>
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/android" className={buttonClass('default', 'default', 'bg-brand-500 hover:bg-brand-600')}>
                  Open APK library <ArrowRight className="size-4" />
                </Link>
                <Link href="/projects/school-apks" className={buttonClass('outlineLight', 'default')}>
                  School APK catalog
                </Link>
              </div>
            </div>
            <div className="lg:col-span-8">
              {pinnedApks.length > 0 ? (
                <ApkLibrary assets={pinnedApks} compact />
              ) : (
                <div className="rounded-2xl border border-dashed border-white/20 p-10 text-center text-sm text-white/55">
                  No APK releases have been synced yet. Press “Sync from GitHub” in the admin dashboard.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- GitHub feed */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <SectionHeading
          eyebrow="GitHub integration"
          title="Repositories, pulled straight from GitHub"
          description="Names, descriptions, languages and update dates come from the GitHub REST API and refresh whenever the admin presses “Sync”."
          action={{ href: '/projects#repositories', label: 'All repositories' }}
        />
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ul className="grid gap-3">
              {repoPreview.map((repo) => (
                <Reveal key={repo.fullName} as="li">
                  <a
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-start justify-between gap-4 rounded-2xl border border-line bg-white p-4 shadow-card transition-colors hover:border-line-strong"
                  >
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-mono text-sm font-semibold text-ink group-hover:text-brand-700">
                        {repo.fullName}
                        {repo.homepage ? (
                          <span className="rounded-full border border-positive-500/25 bg-positive-50 px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.08em] text-positive-700">
                            Live
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-1 line-clamp-1 text-sm text-muted">{repo.description || 'No description.'}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                        {repo.language ? (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="size-2.5 rounded-full" style={{ background: languageColor(repo.language) }} />
                            {repo.language}
                          </span>
                        ) : (
                          <span>Multi-language</span>
                        )}
                        <span>Updated {relativeTime(repo.pushedAt)}</span>
                      </div>
                    </div>
                    <ArrowUpRight className="mt-1 size-4 shrink-0 text-faint transition-colors group-hover:text-brand-600" />
                  </a>
                </Reveal>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <Reveal className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-ink">Language footprint</h3>
                <span className="font-mono text-xs text-faint">by bytes in repos</span>
              </div>
              <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-canvas" role="img" aria-label="Language distribution across repositories">
                {languages.map((l) => (
                  <span key={l.name} style={{ width: `${Math.max(l.percent, 1.5)}%`, background: languageColor(l.name) }} title={`${l.name} ${l.percent}%`} />
                ))}
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {languages.slice(0, 8).map((l) => (
                  <li key={l.name} className="flex items-center justify-between gap-2">
                    <span className="inline-flex min-w-0 items-center gap-2 text-ink-soft">
                      <span className="size-2.5 shrink-0 rounded-full" style={{ background: languageColor(l.name) }} />
                      <span className="truncate">{l.name}</span>
                    </span>
                    <span className="tabular font-mono text-xs text-muted">{l.percent}%</span>
                  </li>
                ))}
              </ul>
              {languages.length === 0 ? <p className="mt-4 text-sm text-muted">Language data appears after the first GitHub sync.</p> : null}
              <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
                {Math.round(totalLangBytes / 1024).toLocaleString('en-US')} KB of source measured across {stats.repos} public repositories.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Skills teaser */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <SectionHeading
          eyebrow="Capabilities"
          title="A stack chosen to ship end-to-end"
          description="From database schema and API design to responsive consoles, Android clients and deployment."
          action={{ href: '/skills', label: 'All skills' }}
        />
        <div className="grid gap-4 md:grid-cols-3">
          {categories.slice(0, 3).map((cat) => (
            <Reveal key={cat.id}>
              <div className="h-full rounded-2xl border border-line bg-white p-5 shadow-card">
                <div className="flex items-center gap-2">
                  <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Sparkles className="size-4" />
                  </span>
                  <h3 className="text-base font-semibold text-ink">{cat.name}</h3>
                </div>
                {cat.description ? <p className="mt-2.5 text-sm leading-relaxed text-muted">{cat.description}</p> : null}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cat.skills.slice(0, 8).map((s) => (
                    <span key={s.id} className="rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-ink-soft">
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------------------- CTA band */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <Reveal className="hero-glow relative overflow-hidden rounded-3xl px-6 py-10 text-white shadow-navy sm:px-10 sm:py-12">
          <div className="grid-lines absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-300">Let’s build</p>
              <h2 className="mt-2 text-[26px] font-bold leading-tight tracking-[-0.025em] sm:text-[32px]">
                Need a system like these built, fixed or extended?
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-white/70">
                Send a message through the contact form — it is validated on the server, stored in the admin inbox and answered by email.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link href="/contact" className={buttonClass('default', 'lg', 'bg-white text-navy-900 hover:bg-brand-50')}>
                Start a conversation <ArrowRight className="size-4" />
              </Link>
              <a href={`https://github.com/${settings.github_username}`} target="_blank" rel="noreferrer" className={buttonClass('outlineLight', 'lg')}>
                <GithubIcon className="size-4" /> GitHub
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

function EmptyNote({ text }: { text: string }) {
  return <p className="rounded-2xl border border-dashed border-line-strong bg-white/60 px-6 py-10 text-center text-sm text-muted">{text}</p>;
}
