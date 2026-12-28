import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, GitFork, Star } from 'lucide-react';
import { buttonClass } from '@/components/ui/button';
import { ScreenshotGallery, type GalleryShot } from '@/components/site/screenshot-gallery';
import { ApkLibrary, type ApkRow } from '@/components/site/apk-library';
import { StatusBadge } from '@/components/site/project-card';
import { getProjectBySlug, getPublishedProjects } from '@/lib/queries';
import { absoluteUrl, ogImage } from '@/lib/site';
import { formatDate, languageColor, relativeTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

const INFRA_RE = /\b(vercel|cloudflare|github pages|docker|netlify|render|railway|supabase|neon|firebase|aws|r2)\b/i;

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
      images: [ogImage],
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

function SectionTitle({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="site-heading scroll-mt-24 text-[28px] leading-[1.12] text-site-ink sm:text-[34px]">
      {children}
    </h2>
  );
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
      caption: s.caption ?? '',
    }))
    .filter((s) => s.url);
  const leadShot = shots.length === 1 ? shots[0] : null;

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

  const repoUrl = project.repoUrl ?? (project.githubRepo ? `https://github.com/${project.githubRepo}` : null);
  const liveUrl = project.liveUrl && !/trycloudflare\.com/i.test(project.liveUrl) ? project.liveUrl : null;
  const tunnelNote = project.liveUrl && !liveUrl ? project.liveNote : null;
  const infra = project.techStack.filter((t) => INFRA_RE.test(t));

  const all = await getPublishedProjects();
  const idx = all.findIndex((p) => p.slug === project.slug);
  const next = idx >= 0 ? all[(idx + 1) % all.length] : null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: project.title,
    description: project.summary,
    url: absoluteUrl(`/projects/${project.slug}`),
    codeRepository: repoUrl ?? undefined,
    programmingLanguage: project.techStack,
    dateModified: project.updatedAt.toISOString(),
    author: { '@type': 'Person', name: 'Miskr Dires', url: `https://github.com/${(project.githubRepo ?? '/').split('/')[0] || 'miskrdires1-ctrl'}` },
    ...(liveUrl ? { sameAs: [liveUrl] } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article>
        <header className="relative overflow-hidden border-b border-site-line">
          <div className="site-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative mx-auto max-w-[1240px] px-4 pb-10 pt-8 sm:px-6 sm:pb-12 sm:pt-10">
            <nav aria-label="Breadcrumb">
              <Link href="/projects" className="inline-flex items-center gap-2 text-[13px] font-medium text-site-ink2 transition-colors hover:text-site-ink">
                <ArrowLeft className="size-3.5" aria-hidden="true" /> All case studies
              </Link>
            </nav>

            <div className="mt-8 grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-9">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11.5px] font-medium uppercase tracking-[0.2em] text-site-ink2">
                  <span className="text-site-accent">{project.category}</span>
                  <span className="text-site-muted" aria-hidden="true">/</span>
                  <StatusBadge status={project.status} />
                  {project.year ? (
                    <>
                      <span className="text-site-muted" aria-hidden="true">/</span>
                      <span>{project.year}</span>
                    </>
                  ) : null}
                </p>
                <h1 className="hero-serif mt-5 max-w-[20ch] text-[38px] leading-[1.04] text-site-ink sm:text-[54px] lg:text-[64px]">{project.title}</h1>
                <p className="site-heading mt-4 max-w-[38ch] text-[19px] leading-[1.35] text-site-accent-2 sm:text-[23px]">{project.tagline}</p>
                <p className="mt-5 max-w-[64ch] text-[16.5px] leading-[1.75] text-site-ink2">{project.summary}</p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  {liveUrl ? (
                    <a href={liveUrl} target="_blank" rel="noreferrer" className={buttonClass('accent', 'lg', 'h-12 px-6 text-[14.5px]')}>
                      {project.liveLabel || 'Open live app'} <ArrowUpRight className="size-4" />
                    </a>
                  ) : null}
                  {repoUrl ? (
                    <a href={repoUrl} target="_blank" rel="noreferrer" className={buttonClass('accentOutline', 'lg', 'h-12 px-6 text-[14.5px]')}>
                      Source on GitHub <ArrowUpRight className="size-4" />
                    </a>
                  ) : null}
                  {apkCount > 0 ? (
                    <a href="#android-builds" className={buttonClass('panel', 'lg', 'h-12 px-6 text-[14.5px]')}>
                      <Download className="size-4" /> Android builds ({apkCount})
                    </a>
                  ) : null}
                </div>
                {project.liveNote && liveUrl ? <p className="mt-3 text-[13px] text-site-muted">{project.liveNote}</p> : null}
                {tunnelNote ? <p className="mt-3 max-w-[60ch] text-[13px] leading-relaxed text-site-muted">{tunnelNote}</p> : null}
              </div>
            </div>
          </div>
        </header>

        {/* Lead screenshot — real capture from the running product */}
        {leadShot ? (
          <figure className="border-b border-site-line">
            <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 sm:py-12">
              <div className="overflow-hidden rounded-lg border border-site-line bg-site-panel">
                <div className="flex items-center gap-2 border-b border-site-line2 px-3.5 py-2.5">
                  <span className="flex gap-1.5" aria-hidden="true">
                    <span className="size-2 rounded-full bg-site-line" />
                    <span className="size-2 rounded-full bg-site-line" />
                    <span className="size-2 rounded-full bg-site-line" />
                  </span>
                  <span className="ml-1 truncate font-mono text-[11px] text-site-muted">{project.slug}</span>
                  <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-[11px] text-site-muted">captured from the product</span>
                </div>
                <Image
                  src={leadShot.url}
                  alt={leadShot.caption || `${project.title} — screenshot of the running application`}
                  width={1280}
                  height={800}
                  sizes="(min-width: 1240px) 1200px, 100vw"
                  className="aspect-[16/9] w-full object-cover object-top"
                  priority
                  decoding="async"
                />
              </div>
              {leadShot.caption ? (
                <figcaption className="mt-3.5 flex items-start gap-3 text-[13px] leading-relaxed text-site-muted">
                  <span className="mt-[7px] h-px w-5 shrink-0 bg-site-accent" aria-hidden="true" />
                  {leadShot.caption}
                </figcaption>
              ) : null}
            </div>
          </figure>
        ) : null}

        {/* Verification strip — only real values from the record */}
        <div className="border-b border-site-line">
          <dl className="mx-auto grid max-w-[1240px] grid-cols-2 gap-px bg-site-line sm:grid-cols-4">
            <div className="bg-site-bg px-4 py-5 sm:px-6">
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-muted">Role</dt>
              <dd className="mt-1.5 text-[15px] font-semibold text-site-ink">{project.role || 'Design, build & ship'}</dd>
            </div>
            <div className="bg-site-bg px-4 py-5 sm:px-6">
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-muted">Primary language</dt>
              <dd className="mt-1.5 flex items-center gap-2 text-[15px] font-semibold text-site-ink">
                {repo?.language ? (
                  <>
                    <span className="size-2.5 rounded-full" style={{ background: languageColor(repo.language) }} aria-hidden="true" /> {repo.language}
                  </>
                ) : (
                  'Multi-language'
                )}
              </dd>
            </div>
            <div className="bg-site-bg px-4 py-5 sm:px-6">
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-muted">Last commit</dt>
              <dd className="mt-1.5 text-[15px] font-semibold text-site-ink">{repo?.pushedAt ? formatDate(repo.pushedAt) : '—'}</dd>
            </div>
            <div className="bg-site-bg px-4 py-5 sm:px-6">
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-muted">{apkCount > 0 ? 'Android builds' : 'Year'}</dt>
              <dd className="tabular mt-1.5 text-[15px] font-semibold text-site-ink">{apkCount > 0 ? apkCount : (project.year ?? '—')}</dd>
            </div>
          </dl>
        </div>

        <div className="mx-auto max-w-[1240px] px-4 pt-14 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Main column */}
            <div className="space-y-16 lg:col-span-8">
              {shots.length > 1 ? (
                <section aria-labelledby="screenshots">
                  <SectionTitle id="screenshots">Screenshots</SectionTitle>
                  <p className="mt-3 text-sm text-site-muted">Captured from the running product. Select any image to enlarge.</p>
                  <div className="mt-6">
                    <ScreenshotGallery shots={shots} />
                  </div>
                </section>
              ) : null}

              <section aria-labelledby="overview">
                <SectionTitle id="overview">Overview</SectionTitle>
                <div className="site-prose mt-5 max-w-[68ch] text-[16px]">
                  {paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </section>

              {project.features.length > 0 ? (
                <section aria-labelledby="built">
                  <SectionTitle id="built">What I built</SectionTitle>
                  <ul className="mt-6 border-t border-site-line">
                    {project.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-5 border-b border-site-line2 py-4">
                        <span className="mt-0.5 w-6 shrink-0 font-mono text-[11.5px] text-site-accent">{String(i + 1).padStart(2, '0')}</span>
                        <span className="text-[15.5px] leading-[1.65] text-site-ink2">{f}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {project.architecture.length > 0 ? (
                <section aria-labelledby="architecture">
                  <SectionTitle id="architecture">System architecture</SectionTitle>
                  <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-site-muted">
                    How the parts of the system fit together, from the top-level entry points down to storage and delivery.
                  </p>
                  <ol className="mt-7">
                    {project.architecture.map((step, i) => (
                      <li key={i}>
                        {i > 0 ? <span aria-hidden="true" className="arch-connector ml-7 block h-8 w-px" /> : null}
                        <div className="flex items-start gap-4 rounded-md border border-site-line bg-site-panel px-5 py-4">
                          <span className="mt-0.5 shrink-0 font-mono text-[11.5px] font-semibold text-site-accent">{String(i + 1).padStart(2, '0')}</span>
                          <p className="text-[15.5px] leading-[1.65] text-site-ink">{step}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}

              {infra.length > 0 || liveUrl ? (
                <section aria-labelledby="deployment">
                  <SectionTitle id="deployment">Deployment</SectionTitle>
                  <p className="mt-4 max-w-[64ch] text-[15.5px] leading-[1.7] text-site-ink2">
                    {liveUrl ? (
                      <>
                        Running in production at{' '}
                        <a href={liveUrl} target="_blank" rel="noreferrer" className="break-all font-medium text-site-accent underline decoration-site-accent/40 underline-offset-4 hover:text-site-ink">
                          {liveUrl.replace(/^https?:\/\//, '')}
                        </a>
                        .{' '}
                      </>
                    ) : null}
                    {project.liveNote && liveUrl ? project.liveNote : 'The stack below is taken directly from the project record.'}
                  </p>
                  {infra.length > 0 ? (
                    <dl className="mt-6 grid gap-px border border-site-line bg-site-line sm:grid-cols-2">
                      {infra.map((item) => (
                        <div key={item} className="flex items-center justify-between gap-3 bg-site-bg px-4 py-3.5">
                          <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-site-muted">Infrastructure</dt>
                          <dd className="font-mono text-[13px] text-site-ink">{item}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </section>
              ) : null}

              {apkCount > 0 ? (
                <section id="android-builds" aria-labelledby="android-builds-title" className="scroll-mt-24">
                  <SectionTitle id="android-builds-title">Android builds</SectionTitle>
                  <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-site-ink2">
                    {apkCount} release asset{apkCount === 1 ? '' : 's'} with version, size, build date and SHA-256 checksum. Enable “Install unknown apps” on Android to sideload, and
                    verify the checksum before installing.
                  </p>
                  <div className="mt-6">
                    <ApkLibrary assets={apkRows} />
                  </div>
                  <p className="mt-4 text-sm text-site-muted">
                    Prefer a per-application view?{' '}
                    <Link href="/android" className="font-medium text-site-accent underline decoration-site-accent/40 underline-offset-4 hover:text-site-ink">
                      Browse the Android catalogue
                    </Link>
                    .
                  </p>
                </section>
              ) : null}
            </div>

            {/* Aside */}
            <aside className="space-y-10 lg:col-span-4">
              <div className="glass-panel rounded-lg p-5">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">Access</h2>
                <div className="mt-4 grid gap-2">
                  {liveUrl ? (
                    <a href={liveUrl} target="_blank" rel="noreferrer" className={buttonClass('accent', 'default', 'w-full')}>
                      {project.liveLabel || 'Open live app'} <ArrowUpRight className="size-4" />
                    </a>
                  ) : null}
                  {repoUrl ? (
                    <a href={repoUrl} target="_blank" rel="noreferrer" className={buttonClass('panel', 'default', 'w-full')}>
                      Source on GitHub <ArrowUpRight className="size-4" />
                    </a>
                  ) : null}
                  {apkCount > 0 ? (
                    <a href="#android-builds" className={buttonClass('panelGhost', 'default', 'w-full')}>
                      <Download className="size-4" /> Android builds ({apkCount})
                    </a>
                  ) : null}
                  {!liveUrl && !repoUrl && apkCount === 0 ? <p className="text-sm text-site-muted">No public link is published for this project yet.</p> : null}
                </div>
                {tunnelNote ? <p className="mt-4 text-[12.5px] leading-relaxed text-site-muted">{tunnelNote}</p> : null}
              </div>

              {project.techStack.length > 0 ? (
                <div>
                  <h2 className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">
                    Stack
                  </h2>
                  <ul className="mt-4 border-t border-site-line">
                    {project.techStack.map((t) => (
                      <li key={t} className="flex items-center justify-between gap-3 border-b border-site-line2 py-2.5 font-mono text-[12.5px] text-site-ink2">
                        {t}
                      </li>
                    ))}
                  </ul>
                  {languageEntries.length > 0 ? (
                    <div className="mt-5">
                      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-site-panel2" role="img" aria-label="Code composition by language">
                        {languageEntries.map(([name, bytes]) => (
                          <span key={name} style={{ width: `${Math.max((bytes / totalLangBytes) * 100, 1.5)}%`, background: languageColor(name) }} title={`${name} ${((bytes / totalLangBytes) * 100).toFixed(1)}%`} />
                        ))}
                      </div>
                      <ul className="mt-3 space-y-1.5 text-xs">
                        {languageEntries.slice(0, 6).map(([name, bytes]) => (
                          <li key={name} className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 text-site-ink2">
                              <span className="size-2 rounded-full" style={{ background: languageColor(name) }} aria-hidden="true" /> {name}
                            </span>
                            <span className="tabular font-mono text-site-muted">{((bytes / totalLangBytes) * 100).toFixed(1)}%</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {repo ? (
                <div className="border-t border-site-line pt-6">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">Verified on GitHub</h2>
                  <p className="mt-3 break-all font-mono text-[13px] font-semibold text-site-ink">{repo.fullName}</p>
                  {repo.description ? <p className="mt-2 text-[13.5px] leading-relaxed text-site-ink2">{repo.description}</p> : null}
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-site-muted">
                    <span className="inline-flex items-center gap-1.5"><Star className="size-3.5" aria-hidden="true" /> {repo.stars} stars</span>
                    <span className="inline-flex items-center gap-1.5"><GitFork className="size-3.5" aria-hidden="true" /> {repo.forks} forks</span>
                    <span>Pushed {repo.pushedAt ? relativeTime(repo.pushedAt) : '—'}</span>
                  </div>
                  <a href={repo.htmlUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-site-accent hover:text-site-ink">
                    Open repository <ArrowUpRight className="size-4" />
                  </a>
                </div>
              ) : null}

              <div className="border-t border-site-line pt-6">
                <h2 className="site-heading text-[22px] leading-snug text-site-ink">Need something like this?</h2>
                <p className="mt-2 text-[14px] leading-relaxed text-site-ink2">Tell me about the system, the users and the deadline — I’ll reply within a day or two.</p>
                <Link href="/contact" className={buttonClass('accent', 'default', 'mt-4 w-full')}>
                  Start a conversation <ArrowRight className="size-4" />
                </Link>
              </div>
            </aside>
          </div>

          {next && next.slug !== project.slug ? (
            <div className="mt-20 border-t border-site-line py-10">
              <Link href={`/projects/${next.slug}`} className="group flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-accent">Next case study</p>
                  <p className="site-heading mt-2 text-[28px] leading-tight text-site-ink transition-colors group-hover:text-site-accent-2 sm:text-[36px]">{next.title}</p>
                  <p className="mt-1.5 max-w-[56ch] text-[15px] text-site-ink2">{next.tagline}</p>
                </div>
                <span className={buttonClass('panel', 'default', 'shrink-0 pointer-events-none')}>
                  Read case study <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </div>
          ) : null}
        </div>
      </article>
    </>
  );
}
