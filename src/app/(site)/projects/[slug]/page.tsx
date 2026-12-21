import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  GitFork,
  Layers,
  ShieldCheck,
  Star,
  Smartphone,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonClass } from '@/components/ui/button';
import { ProjectCover } from '@/components/site/project-cover';
import { ScreenshotGallery, type GalleryShot } from '@/components/site/screenshot-gallery';
import { ApkLibrary, type ApkRow } from '@/components/site/apk-library';
import { StatusBadge } from '@/components/site/project-card';
import { Reveal } from '@/components/site/reveal';
import { getProjectBySlug, getPublishedProjects } from '@/lib/queries';
import { absoluteUrl } from '@/lib/site';
import { formatDate, languageColor, relativeTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProjectBySlug(slug);
  if (!data) return { title: 'Project not found' };
  const { project } = data;
  return {
    title: `${project.title} — ${project.category}`,
    description: project.summary.slice(0, 300),
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: 'article',
      title: `${project.title} — ${project.tagline}`,
      description: project.summary.slice(0, 300),
      url: absoluteUrl(`/projects/${project.slug}`),
    },
    twitter: { card: 'summary_large_image', title: project.title, description: project.summary.slice(0, 200) },
  };
}

function iso(d: Date | null | undefined): string | null {
  return d ? d.toISOString() : null;
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const data = await getProjectBySlug(slug);
  if (!data) notFound();
  const { project, repo, languageEntries } = data;

  const shots: GalleryShot[] = project.screenshots
    .map((s) => ({
      id: s.id,
      url: s.media ? `/api/media/${s.media.id}` : (s.externalUrl ?? ''),
      caption: s.caption,
    }))
    .filter((s) => s.url);

  const apkRows: ApkRow[] = project.apkReleases.flatMap((rel) =>
    rel.assets.map((a) => ({
      id: a.id,
      releaseId: rel.id,
      releaseName: rel.name,
      tagName: rel.tagName,
      releaseUrl: rel.htmlUrl,
      releaseNotes: rel.body,
      publishedAt: iso(rel.publishedAt),
      prerelease: rel.prerelease,
      repoFullName: rel.githubRepo,
      featured: rel.featured,
      projectSlug: project.slug,
      name: a.name,
      appName: a.appName,
      packageName: a.packageName,
      versionName: a.versionName,
      versionCode: a.versionCode,
      builtAt: iso(a.builtAt),
      size: a.size,
      sha256: a.sha256 ?? (a.digest ? a.digest.replace(/^sha256:/, '') : null),
      downloadUrl: a.downloadUrl,
      notes: a.notes,
      pinned: a.pinned,
      downloadCount: a.downloadCount,
    })),
  );
  const apkCount = apkRows.length;
  const totalLangBytes = languageEntries.reduce((n, [, v]) => n + v, 0) || 1;
  const paragraphs = project.description.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  const all = await getPublishedProjects();
  const idx = all.findIndex((p) => p.slug === project.slug);
  const next = idx >= 0 ? all[(idx + 1) % all.length] : null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: project.title,
    description: project.summary,
    url: absoluteUrl(`/projects/${project.slug}`),
    codeRepository: project.repoUrl ?? undefined,
    programmingLanguage: project.techStack,
    dateModified: project.updatedAt.toISOString(),
    author: { '@type': 'Person', name: 'miskrdires1-ctrl', url: `https://github.com/${(project.githubRepo ?? '/').split('/')[0] || 'miskrdires1-ctrl'}` },
    ...(project.liveUrl ? { sameAs: [project.liveUrl] } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero-glow relative overflow-hidden text-white">
        <div className="grid-lines absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-14 sm:pt-14">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[13px] text-white/55">
            <Link href="/projects" className="inline-flex items-center gap-1.5 hover:text-white">
              <ArrowLeft className="size-3.5" /> All projects
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/80">{project.title}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="dark">{project.category}</Badge>
                <StatusBadge status={project.status} />
                {project.featured ? <Badge variant="dark">Featured</Badge> : null}
                {project.year ? <span className="font-mono text-xs text-white/50">{project.year}</span> : null}
              </div>
              <h1 className="mt-4 text-[34px] font-bold leading-[1.06] tracking-[-0.03em] sm:text-[46px]">{project.title}</h1>
              <p className="mt-2 text-lg font-medium text-brand-200">{project.tagline}</p>
              <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-white/70">{project.summary}</p>

              <div className="mt-7 flex flex-wrap gap-3">
                {project.liveUrl ? (
                  <a href={project.liveUrl} target="_blank" rel="noreferrer" className={buttonClass('positive', 'lg', 'bg-emerald-400 text-navy-950 hover:bg-emerald-300')}>
                    Open live app <ArrowUpRight className="size-4" />
                  </a>
                ) : null}
                {project.repoUrl ? (
                  <a href={project.repoUrl} target="_blank" rel="noreferrer" className={buttonClass('outlineLight', 'lg')}>
                    <ExternalLink className="size-4" /> GitHub repository
                  </a>
                ) : null}
                {apkCount > 0 ? (
                  <a href="#apks" className={buttonClass('outlineLight', 'lg')}>
                    <Download className="size-4" /> Download APKs ({apkCount})
                  </a>
                ) : null}
              </div>
              {project.liveNote ? <p className="mt-3 text-xs text-white/55">{project.liveNote}</p> : null}
            </div>

            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-white/12 shadow-navy">
                {shots[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={shots[0].url} alt={shots[0].caption || `${project.title} screenshot`} className="aspect-[16/10] w-full object-cover object-top" />
                ) : (
                  <ProjectCover title={project.title} category={project.category} seed={project.slug} repoPath={project.githubRepo} tech={project.techStack} className="aspect-[16/10] w-full" />
                )}
              </div>
            </div>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-white/45">Primary language</dt>
              <dd className="mt-1 flex items-center gap-2 font-semibold text-white">
                {repo?.language ? (
                  <>
                    <span className="size-2.5 rounded-full" style={{ background: languageColor(repo.language) }} /> {repo.language}
                  </>
                ) : (
                  'Multi-language'
                )}
              </dd>
            </div>
            <div>
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-white/45">Last push</dt>
              <dd className="mt-1 font-semibold text-white">{repo?.pushedAt ? formatDate(repo.pushedAt) : '—'}</dd>
            </div>
            <div>
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-white/45">APK files</dt>
              <dd className="tabular mt-1 font-semibold text-white">{apkCount}</dd>
            </div>
            <div>
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-white/45">Role</dt>
              <dd className="mt-1 font-semibold text-white">{project.role || 'Design, build & ship'}</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-8">
            {/* Screenshots */}
            <section>
              <h2 className="text-[22px] font-bold tracking-[-0.02em] text-ink">Screenshots</h2>
              {shots.length > 0 ? (
                <>
                  <p className="mt-1.5 text-sm text-muted">{shots.length} image{shots.length === 1 ? '' : 's'} captured from the running product. Click to enlarge.</p>
                  <div className="mt-5">
                    <ScreenshotGallery shots={shots} />
                  </div>
                </>
              ) : (
                <div className="mt-4 flex flex-col items-start gap-3 rounded-2xl border border-dashed border-line-strong bg-white/70 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">No screenshots uploaded yet</p>
                    <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
                      Rather than showing a mockup, this case study uses a generated typographic cover. Open the live application to see the real
                      product, or upload real screenshots from the admin dashboard.
                    </p>
                  </div>
                  {project.liveUrl ? (
                    <a href={project.liveUrl} target="_blank" rel="noreferrer" className={buttonClass('positive', 'default', 'shrink-0')}>
                      Open live app <ArrowUpRight className="size-4" />
                    </a>
                  ) : null}
                </div>
              )}
            </section>

            {/* Overview */}
            <section>
              <h2 className="text-[22px] font-bold tracking-[-0.02em] text-ink">Overview</h2>
              <div className="prose-case mt-4 max-w-none">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>

            {/* Features */}
            {project.features.length > 0 ? (
              <section>
                <h2 className="text-[22px] font-bold tracking-[-0.02em] text-ink">Key features</h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {project.features.map((f, i) => (
                    <Reveal key={i} as="li" delay={Math.min(i * 0.03, 0.2)}>
                      <div className="flex h-full items-start gap-3 rounded-xl border border-line bg-white p-4 shadow-card">
                        <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-positive-500" aria-hidden="true" />
                        <span className="text-sm leading-relaxed text-ink-soft">{f}</span>
                      </div>
                    </Reveal>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Architecture */}
            {project.architecture.length > 0 ? (
              <section>
                <h2 className="text-[22px] font-bold tracking-[-0.02em] text-ink">Architecture &amp; how it works</h2>
                <ol className="mt-5 space-y-3">
                  {project.architecture.map((step, i) => (
                    <li key={i} className="flex items-start gap-4 rounded-xl border border-line bg-white p-4 shadow-card">
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-navy-900 font-mono text-xs font-semibold text-white">{String(i + 1).padStart(2, '0')}</span>
                      <span className="pt-0.5 text-sm leading-relaxed text-ink-soft">{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {/* APK downloads */}
            {apkCount > 0 ? (
              <section id="apks" className="scroll-mt-24">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="size-5 text-brand-700" />
                  <h2 className="text-[22px] font-bold tracking-[-0.02em] text-ink">Android downloads</h2>
                </div>
                <p className="mt-1.5 text-sm text-muted">
                  Real release assets from GitHub with version, size, build date and SHA-256. Enable “Install unknown apps” on Android to sideload.
                </p>
                <div className="mt-5">
                  <ApkLibrary assets={apkRows} />
                </div>
              </section>
            ) : null}
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">At a glance</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">Status</dt>
                  <dd><StatusBadge status={project.status} /></dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">Category</dt>
                  <dd className="font-medium text-ink">{project.category}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">Role</dt>
                  <dd className="text-right font-medium text-ink">{project.role || 'Design, build & ship'}</dd>
                </div>
                {project.year ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="inline-flex items-center gap-1.5 text-muted"><Calendar className="size-3.5" /> Year</dt>
                    <dd className="font-medium text-ink">{project.year}</dd>
                  </div>
                ) : null}
                {project.liveUrl ? (
                  <div className="border-t border-line pt-3">
                    <dt className="text-muted">Live application</dt>
                    <dd className="mt-1.5">
                      <a href={project.liveUrl} target="_blank" rel="noreferrer" className={buttonClass('positive', 'sm', 'w-full')}>
                        {project.liveLabel || 'Open live app'} <ArrowUpRight className="size-4" />
                      </a>
                      <p className="mt-1.5 break-all font-mono text-[11px] text-faint">{project.liveUrl}</p>
                    </dd>
                  </div>
                ) : null}
                {project.repoUrl ? (
                  <div className="border-t border-line pt-3">
                    <dt className="text-muted">Source code</dt>
                    <dd className="mt-1.5">
                      <a href={project.repoUrl} target="_blank" rel="noreferrer" className={buttonClass('secondary', 'sm', 'w-full')}>
                        <ExternalLink className="size-4" /> View on GitHub
                      </a>
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>

            {project.techStack.length > 0 ? (
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                  <Layers className="size-3.5" /> Tech stack
                </h3>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.techStack.map((t) => (
                    <span key={t} className="rounded-lg border border-line bg-canvas px-2.5 py-1 font-mono text-xs text-ink-soft">
                      {t}
                    </span>
                  ))}
                </div>
                {languageEntries.length > 0 ? (
                  <>
                    <div className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-canvas" role="img" aria-label="Code composition by language">
                      {languageEntries.map(([name, bytes]) => (
                        <span key={name} style={{ width: `${Math.max((bytes / totalLangBytes) * 100, 1.5)}%`, background: languageColor(name) }} title={`${name} ${((bytes / totalLangBytes) * 100).toFixed(1)}%`} />
                      ))}
                    </div>
                    <ul className="mt-3 space-y-1.5 text-xs">
                      {languageEntries.slice(0, 6).map(([name, bytes]) => (
                        <li key={name} className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-ink-soft">
                            <span className="size-2.5 rounded-full" style={{ background: languageColor(name) }} /> {name}
                          </span>
                          <span className="tabular font-mono text-muted">{((bytes / totalLangBytes) * 100).toFixed(1)}%</span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>
            ) : null}

            {repo ? (
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                  <ShieldCheck className="size-3.5 text-positive-600" /> Verified on GitHub
                </h3>
                <p className="mt-3 break-all font-mono text-[13px] font-semibold text-ink">{repo.fullName}</p>
                {repo.description ? <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{repo.description}</p> : null}
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
                  <span className="inline-flex items-center gap-1"><Star className="size-3.5" /> {repo.stars} stars</span>
                  <span className="inline-flex items-center gap-1"><GitFork className="size-3.5" /> {repo.forks} forks</span>
                  <span>Pushed {repo.pushedAt ? relativeTime(repo.pushedAt) : '—'}</span>
                </div>
                {repo.topics.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {repo.topics.slice(0, 8).map((t) => (
                      <span key={t} className="rounded-md bg-brand-50 px-2 py-0.5 font-mono text-[11px] text-brand-700">{t}</span>
                    ))}
                  </div>
                ) : null}
                <a href={repo.htmlUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800">
                  Open repository <ArrowUpRight className="size-4" />
                </a>
              </div>
            ) : null}

            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Last updated</h3>
              <p className="mt-2 text-sm text-ink-soft">
                {formatDate(project.updatedAt, { month: 'long' })} · <span className="text-muted">{relativeTime(project.updatedAt)}</span>
              </p>
              <Link href="/contact" className={buttonClass('default', 'sm', 'mt-4 w-full')}>
                Build something like this <ArrowRight className="size-4" />
              </Link>
            </div>
          </aside>
        </div>

        {next && next.slug !== project.slug ? (
          <div className="mt-16 flex flex-col items-start justify-between gap-3 rounded-2xl border border-line bg-white px-5 py-4 shadow-card sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Next case study</p>
              <p className="mt-1 text-lg font-semibold tracking-[-0.01em] text-ink">{next.title}</p>
              <p className="text-sm text-muted">{next.tagline}</p>
            </div>
            <Link href={`/projects/${next.slug}`} className={buttonClass('secondary', 'default', 'shrink-0')}>
              Read case study <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : null}
      </div>
    </>
  );
}
