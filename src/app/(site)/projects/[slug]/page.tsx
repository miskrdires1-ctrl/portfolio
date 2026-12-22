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
    author: { '@type': 'Person', name: 'Miskr Dires', url: `https://github.com/${(project.githubRepo ?? '/').split('/')[0] || 'miskrdires1-ctrl'}` },
    ...(project.liveUrl ? { sameAs: [project.liveUrl] } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="relative overflow-hidden border-b border-site-line/60">
        <div className="site-grid absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="site-glow absolute -top-24 left-1/2 h-80 w-[720px] -translate-x-1/2 opacity-60" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1240px] px-4 pb-12 pt-10 sm:px-6 sm:pb-14 sm:pt-14">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[13px] text-site-muted">
            <Link href="/projects" className="inline-flex items-center gap-1.5 transition-colors hover:text-site-ink">
              <ArrowLeft className="size-3.5" /> All projects
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-site-ink2">{project.title}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="accent">{project.category}</Badge>
                <StatusBadge status={project.status} />
                {project.featured ? <Badge variant="panel">Featured</Badge> : null}
                {project.year ? <span className="font-mono text-xs text-site-muted">{project.year}</span> : null}
              </div>
              <h1 className="site-heading mt-4 text-[36px] leading-[1.06] text-site-ink sm:text-[50px]">{project.title}</h1>
              <p className="mt-2 text-lg font-medium text-site-accent">{project.tagline}</p>
              <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-site-ink2">{project.summary}</p>

              <div className="mt-7 flex flex-wrap gap-3">
                {project.liveUrl ? (
                  <a href={project.liveUrl} target="_blank" rel="noreferrer" className={buttonClass('accent', 'lg')}>
                    Open live app <ArrowUpRight className="size-4" />
                  </a>
                ) : null}
                {project.repoUrl ? (
                  <a href={project.repoUrl} target="_blank" rel="noreferrer" className={buttonClass('panel', 'lg')}>
                    <ExternalLink className="size-4" /> GitHub repository
                  </a>
                ) : null}
                {apkCount > 0 ? (
                  <a href="#apks" className={buttonClass('accentOutline', 'lg')}>
                    <Download className="size-4" /> Download APKs ({apkCount})
                  </a>
                ) : null}
              </div>
              {project.liveNote ? <p className="mt-3 text-xs text-site-muted">{project.liveNote}</p> : null}
            </div>

            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-site-line bg-site-panel shadow-site">
                {shots[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={shots[0].url} alt={shots[0].caption || `${project.title} screenshot`} className="aspect-[16/10] w-full object-cover object-top" />
                ) : (
                  <ProjectCover title={project.title} category={project.category} seed={project.slug} repoPath={project.githubRepo} tech={project.techStack} className="aspect-[16/10] w-full" />
                )}
              </div>
            </div>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-site-line pt-6 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-site-muted">Primary language</dt>
              <dd className="mt-1 flex items-center gap-2 font-semibold text-site-ink">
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
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-site-muted">Last push</dt>
              <dd className="mt-1 font-semibold text-site-ink">{repo?.pushedAt ? formatDate(repo.pushedAt) : '—'}</dd>
            </div>
            <div>
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-site-muted">APK files</dt>
              <dd className="tabular mt-1 font-semibold text-site-accent">{apkCount}</dd>
            </div>
            <div>
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.15em] text-site-muted">Role</dt>
              <dd className="mt-1 font-semibold text-site-ink">{project.role || 'Design, build & ship'}</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="mx-auto max-w-[1240px] px-4 pt-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-8">
            {/* Screenshots */}
            <section>
              <h2 className="site-heading text-[26px] leading-tight text-site-ink sm:text-[30px]">Screenshots</h2>
              {shots.length > 0 ? (
                <>
                  <p className="mt-2 text-sm text-site-ink2">{shots.length} image{shots.length === 1 ? '' : 's'} captured from the running product. Click to enlarge.</p>
                  <div className="mt-5">
                    <ScreenshotGallery shots={shots} />
                  </div>
                </>
              ) : (
                <div className="mt-4 flex flex-col items-start gap-3 rounded-2xl border border-dashed border-site-line bg-site-panel/60 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-site-ink">No screenshots uploaded yet</p>
                    <p className="mt-1 max-w-xl text-sm leading-relaxed text-site-muted">
                      Rather than showing a mockup, this case study uses a generated typographic cover. Open the live application to see the real
                      product, or upload real screenshots from the admin dashboard.
                    </p>
                  </div>
                  {project.liveUrl ? (
                    <a href={project.liveUrl} target="_blank" rel="noreferrer" className={buttonClass('accent', 'default', 'shrink-0')}>
                      Open live app <ArrowUpRight className="size-4" />
                    </a>
                  ) : null}
                </div>
              )}
            </section>

            {/* Overview */}
            <section>
              <h2 className="site-heading text-[26px] leading-tight text-site-ink sm:text-[30px]">Overview</h2>
              <div className="site-prose mt-4 max-w-none text-[15px]">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>

            {/* Features */}
            {project.features.length > 0 ? (
              <section>
                <h2 className="site-heading text-[26px] leading-tight text-site-ink sm:text-[30px]">Key features</h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {project.features.map((f, i) => (
                    <li key={i} className="h-full">
                      <div className="flex h-full items-start gap-3 rounded-xl border border-site-line bg-site-panel p-4">
                        <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-site-accent" aria-hidden="true" />
                        <span className="text-sm leading-relaxed text-site-ink2">{f}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Architecture */}
            {project.architecture.length > 0 ? (
              <section>
                <h2 className="site-heading text-[26px] leading-tight text-site-ink sm:text-[30px]">Architecture &amp; how it works</h2>
                <ol className="mt-5 space-y-3">
                  {project.architecture.map((step, i) => (
                    <li key={i} className="flex items-start gap-4 rounded-xl border border-site-line bg-site-panel p-4">
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-site-accent font-mono text-xs font-bold text-site-accent-ink">{String(i + 1).padStart(2, '0')}</span>
                      <span className="pt-0.5 text-sm leading-relaxed text-site-ink2">{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {/* APK downloads */}
            {apkCount > 0 ? (
              <section id="apks" className="scroll-mt-24">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-xl bg-site-accent-soft text-site-accent">
                    <Smartphone className="size-4.5" />
                  </span>
                  <h2 className="site-heading text-[26px] leading-tight text-site-ink sm:text-[30px]">Android downloads</h2>
                </div>
                <p className="mt-3 text-sm text-site-ink2">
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
            <div className="rounded-2xl border border-site-line bg-site-panel p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">At a glance</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-site-muted">Status</dt>
                  <dd><StatusBadge status={project.status} /></dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-site-muted">Category</dt>
                  <dd className="font-medium text-site-ink">{project.category}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-site-muted">Role</dt>
                  <dd className="text-right font-medium text-site-ink">{project.role || 'Design, build & ship'}</dd>
                </div>
                {project.year ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="inline-flex items-center gap-1.5 text-site-muted"><Calendar className="size-3.5" /> Year</dt>
                    <dd className="font-medium text-site-ink">{project.year}</dd>
                  </div>
                ) : null}
                {project.liveUrl ? (
                  <div className="border-t border-site-line pt-3">
                    <dt className="text-site-muted">Live application</dt>
                    <dd className="mt-2">
                      <a href={project.liveUrl} target="_blank" rel="noreferrer" className={buttonClass('accent', 'sm', 'w-full')}>
                        {project.liveLabel || 'Open live app'} <ArrowUpRight className="size-4" />
                      </a>
                      <p className="mt-2 break-all font-mono text-[11px] text-site-muted">{project.liveUrl}</p>
                    </dd>
                  </div>
                ) : null}
                {project.repoUrl ? (
                  <div className="border-t border-site-line pt-3">
                    <dt className="text-site-muted">Source code</dt>
                    <dd className="mt-2">
                      <a href={project.repoUrl} target="_blank" rel="noreferrer" className={buttonClass('panel', 'sm', 'w-full')}>
                        <ExternalLink className="size-4" /> View on GitHub
                      </a>
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>

            {project.techStack.length > 0 ? (
              <div className="rounded-2xl border border-site-line bg-site-panel p-5">
                <h3 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">
                  <Layers className="size-3.5 text-site-accent" /> Tech stack
                </h3>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.techStack.map((t) => (
                    <span key={t} className="rounded-lg border border-site-line2 bg-site-panel2 px-2.5 py-1 font-mono text-xs text-site-ink2">
                      {t}
                    </span>
                  ))}
                </div>
                {languageEntries.length > 0 ? (
                  <>
                    <div className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-site-panel2" role="img" aria-label="Code composition by language">
                      {languageEntries.map(([name, bytes]) => (
                        <span key={name} style={{ width: `${Math.max((bytes / totalLangBytes) * 100, 1.5)}%`, background: languageColor(name) }} title={`${name} ${((bytes / totalLangBytes) * 100).toFixed(1)}%`} />
                      ))}
                    </div>
                    <ul className="mt-3 space-y-1.5 text-xs">
                      {languageEntries.slice(0, 6).map(([name, bytes]) => (
                        <li key={name} className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-site-ink2">
                            <span className="size-2.5 rounded-full" style={{ background: languageColor(name) }} /> {name}
                          </span>
                          <span className="tabular font-mono text-site-muted">{((bytes / totalLangBytes) * 100).toFixed(1)}%</span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>
            ) : null}

            {repo ? (
              <div className="rounded-2xl border border-site-line bg-site-panel p-5">
                <h3 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">
                  <ShieldCheck className="size-3.5 text-site-accent" /> Verified on GitHub
                </h3>
                <p className="mt-3 break-all font-mono text-[13px] font-semibold text-site-ink">{repo.fullName}</p>
                {repo.description ? <p className="mt-1.5 text-[13px] leading-relaxed text-site-ink2">{repo.description}</p> : null}
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-site-muted">
                  <span className="inline-flex items-center gap-1"><Star className="size-3.5" /> {repo.stars} stars</span>
                  <span className="inline-flex items-center gap-1"><GitFork className="size-3.5" /> {repo.forks} forks</span>
                  <span>Pushed {repo.pushedAt ? relativeTime(repo.pushedAt) : '—'}</span>
                </div>
                {repo.topics.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {repo.topics.slice(0, 8).map((t) => (
                      <span key={t} className="rounded-md border border-site-accent/25 bg-site-accent-soft px-2 py-0.5 font-mono text-[11px] text-site-accent">{t}</span>
                    ))}
                  </div>
                ) : null}
                <a href={repo.htmlUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-site-accent hover:text-site-ink">
                  Open repository <ArrowUpRight className="size-4" />
                </a>
              </div>
            ) : null}

            <div className="rounded-2xl border border-site-accent/30 bg-site-accent-soft p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-accent">Last updated</h3>
              <p className="mt-2 text-sm text-site-ink2">
                {formatDate(project.updatedAt, { month: 'long' })} · <span className="text-site-muted">{relativeTime(project.updatedAt)}</span>
              </p>
              <Link href="/contact" className={buttonClass('accent', 'sm', 'mt-4 w-full')}>
                Build something like this <ArrowRight className="size-4" />
              </Link>
            </div>
          </aside>
        </div>

        {next && next.slug !== project.slug ? (
          <div className="mt-16 flex flex-col items-start justify-between gap-4 rounded-2xl border border-site-line bg-site-panel px-5 py-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-accent">Next case study</p>
              <p className="site-heading mt-1.5 text-[22px] text-site-ink">{next.title}</p>
              <p className="text-sm text-site-muted">{next.tagline}</p>
            </div>
            <Link href={`/projects/${next.slug}`} className={buttonClass('panel', 'default', 'shrink-0')}>
              Read case study <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : null}
      </div>
    </>
  );
}
