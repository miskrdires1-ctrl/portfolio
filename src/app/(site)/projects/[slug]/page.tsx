import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, GitFork, Star } from 'lucide-react';
import { buttonClass } from '@/components/ui/button';
import { CARD, CONTAINER, rise } from '@/components/site/section';
import { Reveal } from '@/components/site/reveal';
import { ArchitectureDiagram } from '@/components/site/architecture-diagram';
import { ScreenshotGallery, type GalleryShot } from '@/components/site/screenshot-gallery';
import { ApkLibrary, type ApkRow } from '@/components/site/apk-library';
import { StatusBadge } from '@/components/site/project-card';
import { getProjectBySlug, getPublishedProjects } from '@/lib/queries';
import { PROJECT_META } from '@/lib/project-catalog';
import { getProjectArchitecture } from '@/lib/architecture';
import { FLOW_TYPE_META, LAYER_META, nodeLayer, type ArchLayer } from '@/lib/architecture/types';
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

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-site-accent-2">{children}</p>;
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const data = await getProjectBySlug(slug);
  if (!data) notFound();
  const { project, repo, languageEntries } = data;
  const catalogMeta = PROJECT_META[project.slug] ?? null;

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

  const stack = catalogMeta?.stack && catalogMeta.stack.length > 0 ? catalogMeta.stack : project.techStack;
  const architecture = getProjectArchitecture(project.slug, {
    title: project.title,
    techStack: stack,
    architecture: project.architecture,
  });
  const nodeLabels = new Map(architecture.nodes.map((n) => [n.id, n.label]));
  const layersPresent = Array.from(new Set(architecture.nodes.map(nodeLayer))) as ArchLayer[];
  const problem = catalogMeta?.problem ?? null;
  const approach = catalogMeta?.approach ?? null;
  const contribution = catalogMeta?.contribution ?? null;
  const decisions = catalogMeta?.decisions ?? [];
  const archNotes = architecture.notes ?? [];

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
    <div className="pf-ivory min-h-[calc(100vh-72px)] lg:min-h-[calc(100vh-92px)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article>
        <header className="relative overflow-hidden border-b border-site-line">
          <div className="site-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className={`${CONTAINER} relative pb-10 pt-8 sm:pb-12 sm:pt-10`}>
            <nav aria-label="Breadcrumb" className="hero-rise flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium" style={rise(0)}>
              <Link href="/projects" className="group inline-flex items-center gap-2 text-site-ink2 transition-colors hover:text-site-ink">
                <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" /> All case studies
              </Link>
              <span className="text-site-muted" aria-hidden="true">/</span>
              <span className="text-site-muted">{project.title}</span>
            </nav>

            <div className="mt-8 grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-9">
                <p className="hero-rise flex flex-wrap items-center gap-x-3 gap-y-2 text-[11.5px] font-medium uppercase tracking-[0.2em] text-site-ink2" style={rise(70)}>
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
                <h1 className="hero-serif hero-rise mt-5 max-w-[20ch] text-[38px] leading-[1.04] text-site-ink sm:text-[54px] lg:text-[64px]" style={rise(130)}>
                  {project.title}
                </h1>
                <p className="site-heading hero-rise mt-4 max-w-[38ch] text-[19px] leading-[1.35] text-site-accent-2 sm:text-[23px]" style={rise(190)}>
                  {project.tagline}
                </p>
                <p className="hero-rise mt-5 max-w-[64ch] text-[16.5px] leading-[1.75] text-site-ink2" style={rise(250)}>
                  {project.summary}
                </p>

                <div className="hero-rise mt-8 flex flex-wrap items-center gap-3" style={rise(310)}>
                  {liveUrl ? (
                    <a href={liveUrl} target="_blank" rel="noreferrer" className={buttonClass('accent', 'lg', 'h-12 px-6 text-[14.5px]')} data-action="live">
                      {project.liveLabel || 'Open live app'} <ArrowUpRight className="size-4" />
                    </a>
                  ) : null}
                  {repoUrl ? (
                    <a href={repoUrl} target="_blank" rel="noreferrer" className={buttonClass('accentOutline', 'lg', 'h-12 px-6 text-[14.5px]')} data-action="github">
                      Source on GitHub <ArrowUpRight className="size-4" />
                    </a>
                  ) : null}
                  {apkCount > 0 ? (
                    <a href="#android-builds" className={buttonClass('panel', 'lg', 'h-12 px-6 text-[14.5px]')}>
                      <Download className="size-4" /> Android builds ({apkCount})
                    </a>
                  ) : null}
                </div>
                {project.liveNote && liveUrl ? (
                  <p className="hero-rise mt-3 text-[13px] text-site-muted" style={rise(370)}>
                    {project.liveNote}
                  </p>
                ) : null}
                {tunnelNote ? (
                  <p className="hero-rise mt-3 max-w-[60ch] text-[13px] leading-relaxed text-site-muted" style={rise(370)}>
                    {tunnelNote}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </header>

        {/* Lead screenshot — real capture from the running product */}
        {leadShot ? (
          <figure className="border-b border-site-line">
            <Reveal className={`${CONTAINER} py-10 sm:py-12`}>
              <div className="overflow-hidden rounded-xl border border-site-line bg-site-panel shadow-[0_30px_60px_-44px_rgba(40,32,20,0.45)]">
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
                  sizes="(min-width: 1334px) 1230px, 100vw"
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
            </Reveal>
          </figure>
        ) : null}

        {/* Verification strip — only real values from the record */}
        <div className="border-b border-site-line">
          <dl className="mx-auto grid max-w-[1334px] grid-cols-2 gap-px bg-site-line sm:grid-cols-4">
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

        {/* Interactive architecture + workflow */}
        <section id="architecture" className="scroll-mt-24 border-b border-site-line">
          <div className={`${CONTAINER} py-12 sm:py-14`}>
            <Reveal className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
              <div className="max-w-[64ch]">
                <Eyebrow>Architecture</Eyebrow>
                <h2 className="hero-serif mt-2 text-[30px] leading-[1.08] text-site-ink sm:text-[38px]">{architecture.title}</h2>
                <p className="mt-3 text-[15.5px] leading-[1.7] text-site-ink2">{architecture.summary}</p>
              </div>
              <ul className="flex flex-wrap gap-2" aria-label="Component layers in this diagram">
                {layersPresent.map((layer) => (
                  <li key={layer} className={`arch-layer-badge arch-layer-${layer}`} title={LAYER_META[layer].description}>
                    {LAYER_META[layer].label}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal className="mt-7" delay={0.08}>
              <div data-detail-diagram>
                <ArchitectureDiagram data={architecture} hideNotes />
              </div>
            </Reveal>

            {archNotes.length > 0 ? (
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {archNotes.map((note, i) => (
                  <Reveal key={i} as="li" delay={Math.min(i * 0.04, 0.12)} className="flex items-start gap-2.5 rounded-lg border border-site-line2 bg-site-panel2 px-3.5 py-2.5 text-[13px] leading-relaxed text-site-ink2">
                    <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-site-accent" aria-hidden="true" />
                    {note}
                  </Reveal>
                ))}
              </ul>
            ) : null}
          </div>
        </section>

        <div className={`${CONTAINER} pb-16 pt-12 sm:pb-20 sm:pt-16`}>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Main column */}
            <div className="space-y-16 lg:col-span-8">
              {shots.length > 1 ? (
                <section aria-labelledby="screenshots">
                  <Reveal>
                    <SectionTitle id="screenshots">Screenshots</SectionTitle>
                    <p className="mt-3 text-sm text-site-muted">Captured from the running product. Select any image to enlarge.</p>
                    <div className="mt-6">
                      <ScreenshotGallery shots={shots} />
                    </div>
                  </Reveal>
                </section>
              ) : null}

              <section aria-labelledby="overview">
                <Reveal>
                  <SectionTitle id="overview">Overview</SectionTitle>
                  <div className="site-prose mt-5 max-w-[68ch] text-[16px]">
                    {paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </Reveal>
              </section>

              {problem || approach ? (
                <section aria-labelledby="problem-solution">
                  <Reveal>
                    <SectionTitle id="problem-solution">Problem &amp; solution</SectionTitle>
                  </Reveal>
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    {problem ? (
                      <Reveal className={`${CARD} p-5`}>
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-accent-2">The problem</p>
                        <p className="mt-2.5 text-[14.5px] leading-[1.7] text-site-ink2">{problem}</p>
                      </Reveal>
                    ) : null}
                    {approach ? (
                      <Reveal className={`${CARD} p-5`} delay={0.06}>
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-accent-2">The approach</p>
                        <p className="mt-2.5 text-[14.5px] leading-[1.7] text-site-ink2">{approach}</p>
                      </Reveal>
                    ) : null}
                  </div>
                </section>
              ) : null}

              {project.features.length > 0 ? (
                <section aria-labelledby="built">
                  <Reveal>
                    <SectionTitle id="built">Main features</SectionTitle>
                  </Reveal>
                  <ul className="mt-6 border-t border-site-line">
                    {project.features.map((f, i) => (
                      <Reveal key={i} as="li" delay={Math.min(i * 0.03, 0.15)} className="flex items-start gap-5 border-b border-site-line2 py-4">
                        <span className="mt-0.5 w-6 shrink-0 font-mono text-[11.5px] text-site-accent">{String(i + 1).padStart(2, '0')}</span>
                        <span className="text-[15.5px] leading-[1.65] text-site-ink2">{f}</span>
                      </Reveal>
                    ))}
                  </ul>
                </section>
              ) : null}

              {contribution ? (
                <section aria-labelledby="contribution">
                  <Reveal>
                    <SectionTitle id="contribution">My role &amp; contributions</SectionTitle>
                    <div className="mt-6 rounded-2xl border border-site-line border-l-2 border-l-[#c9a97f] bg-white p-5 shadow-[0_26px_60px_-46px_rgba(40,32,20,0.5)] sm:p-6">
                      {project.role ? (
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-muted">Role · {project.role}</p>
                      ) : null}
                      <p className="mt-2.5 max-w-[64ch] text-[15.5px] leading-[1.7] text-site-ink2">{contribution}</p>
                    </div>
                  </Reveal>
                </section>
              ) : null}

              {architecture.flows.length > 0 ? (
                <section aria-labelledby="workflow">
                  <Reveal>
                    <SectionTitle id="workflow">System workflow</SectionTitle>
                    <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-site-muted">
                      Each operational flow step by step — the same flows that animate in the diagram above. Open the diagram to play any of them on the map.
                    </p>
                  </Reveal>
                  <div className="mt-6 grid gap-4" data-workflow>
                    {architecture.flows.map((flow, fi) => {
                      const meta = FLOW_TYPE_META[flow.type];
                      return (
                        <Reveal key={flow.id} delay={Math.min(fi * 0.05, 0.15)}>
                          <article className={`${CARD} h-full p-5`} data-workflow-flow={flow.id}>
                            <header className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                              <span className="font-mono text-[11px] font-semibold text-site-accent">{String(fi + 1).padStart(2, '0')}</span>
                              <h3 className="site-heading text-[19px] leading-tight text-site-ink">{flow.name}</h3>
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-site-line px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-site-ink2">
                                <span className="size-1.5 rounded-full" style={{ background: meta.color }} aria-hidden="true" />
                                {meta.label}
                              </span>
                              <span className="ml-auto font-mono text-[11px] text-site-muted">{flow.steps.length} steps</span>
                            </header>
                            <p className="mt-2 text-[14px] leading-relaxed text-site-ink2">{flow.summary}</p>
                            <ol className="mt-4 space-y-3">
                              {flow.steps.map((s, si) => (
                                <li key={si} className="flex gap-3">
                                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-site-line font-mono text-[10px] font-semibold text-site-ink2">{si + 1}</span>
                                  <div className="min-w-0">
                                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-semibold text-site-ink">
                                      {s.title}
                                      {nodeLabels.get(s.node) ? (
                                        <span className="rounded-full bg-site-accent-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-site-accent-2">{nodeLabels.get(s.node)}</span>
                                      ) : null}
                                    </p>
                                    <p className="mt-0.5 text-[13.5px] leading-[1.65] text-site-ink2">{s.detail}</p>
                                  </div>
                                </li>
                              ))}
                            </ol>
                          </article>
                        </Reveal>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {decisions.length > 0 ? (
                <section aria-labelledby="challenges">
                  <Reveal>
                    <SectionTitle id="challenges">Challenges &amp; engineering decisions</SectionTitle>
                  </Reveal>
                  <ul className="mt-6 grid gap-4">
                    {decisions.map((d, i) => (
                      <Reveal key={i} as="li" delay={Math.min(i * 0.04, 0.12)} className={`${CARD} p-5`}>
                        <p className="flex items-start gap-3 text-[15.5px] font-semibold leading-snug text-site-ink">
                          <span className="mt-0.5 font-mono text-[11.5px] font-medium text-site-accent">{String(i + 1).padStart(2, '0')}</span>
                          {d.title}
                        </p>
                        <p className="mt-2 pl-[2.05rem] text-[14.5px] leading-[1.7] text-site-ink2">{d.detail}</p>
                      </Reveal>
                    ))}
                  </ul>
                </section>
              ) : null}

              {project.architecture.length > 0 ? (
                <section aria-labelledby="architecture-notes">
                  <Reveal>
                    <SectionTitle id="architecture-notes">Architecture notes</SectionTitle>
                  </Reveal>
                  <ol className="mt-7">
                    {project.architecture.map((step, i) => (
                      <Reveal key={i} as="li" delay={Math.min(i * 0.04, 0.12)}>
                        {i > 0 ? <span aria-hidden="true" className="arch-connector ml-7 block h-8 w-px" /> : null}
                        <div className="flex items-start gap-4 rounded-lg border border-site-line bg-white px-5 py-4">
                          <span className="mt-0.5 shrink-0 font-mono text-[11.5px] font-semibold text-site-accent">{String(i + 1).padStart(2, '0')}</span>
                          <p className="text-[15.5px] leading-[1.65] text-site-ink">{step}</p>
                        </div>
                      </Reveal>
                    ))}
                  </ol>
                </section>
              ) : null}

              {infra.length > 0 || liveUrl ? (
                <section aria-labelledby="deployment">
                  <Reveal>
                    <SectionTitle id="deployment">Live demo &amp; deployment</SectionTitle>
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
                      <dl className="mt-6 grid gap-px overflow-hidden rounded-xl border border-site-line bg-site-line sm:grid-cols-2">
                        {infra.map((item) => (
                          <div key={item} className="flex items-center justify-between gap-3 bg-white px-4 py-3.5">
                            <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-site-muted">Infrastructure</dt>
                            <dd className="font-mono text-[13px] text-site-ink">{item}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : null}
                  </Reveal>
                </section>
              ) : null}

              {apkCount > 0 ? (
                <section id="android-builds" aria-labelledby="android-builds-title" className="scroll-mt-24">
                  <Reveal>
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
                  </Reveal>
                </section>
              ) : null}
            </div>

            {/* Aside */}
            <aside className="space-y-6 lg:col-span-4">
              <Reveal>
                <div className={`${CARD} p-5`}>
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">Live demo &amp; source</h2>
                  <div className="mt-4 grid gap-2">
                    {liveUrl ? (
                      <a href={liveUrl} target="_blank" rel="noreferrer" className={buttonClass('accent', 'default', 'w-full')} data-action="live">
                        {project.liveLabel || 'Open live app'} <ArrowUpRight className="size-4" />
                      </a>
                    ) : null}
                    {repoUrl ? (
                      <a href={repoUrl} target="_blank" rel="noreferrer" className={buttonClass('panel', 'default', 'w-full')} data-action="github">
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
              </Reveal>

              {stack.length > 0 ? (
                <Reveal delay={0.05}>
                  <h2 className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">
                    Stack
                  </h2>
                  <ul className="mt-4 border-t border-site-line">
                    {stack.map((t) => (
                      <li key={t} className="flex items-center justify-between gap-3 border-b border-site-line2 py-2.5 font-mono text-[12.5px] text-site-ink2">
                        {t}
                      </li>
                    ))}
                  </ul>
                  {languageEntries.length > 0 ? (
                    <div className="mt-5">
                      <div className="pf-grow-x flex h-1.5 w-full overflow-hidden rounded-full bg-site-panel2" role="img" aria-label="Code composition by language">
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
                </Reveal>
              ) : null}

              {layersPresent.length > 0 ? (
                <Reveal delay={0.1}>
                  <div className="border-t border-site-line pt-6">
                    <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">How to read the diagram</h2>
                    <ul className="mt-3 grid gap-2.5 text-[13px] leading-relaxed text-site-ink2">
                      {layersPresent.map((layer) => (
                        <li key={layer} className="flex items-start gap-2.5">
                          <span className={`arch-layer-badge arch-layer-${layer} mt-0.5 shrink-0`}>{LAYER_META[layer].short}</span>
                          <span>{LAYER_META[layer].description}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ) : null}

              {repo ? (
                <Reveal delay={0.14}>
                  <div className="border-t border-site-line pt-6">
                    <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">Verified on GitHub</h2>
                    <p className="mt-3 break-all font-mono text-[13px] font-semibold text-site-ink">{repo.fullName}</p>
                    {repo.description ? <p className="mt-2 text-[13.5px] leading-relaxed text-site-ink2">{repo.description}</p> : null}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-site-muted">
                      <span className="inline-flex items-center gap-1.5"><Star className="size-3.5" aria-hidden="true" /> {repo.stars} stars</span>
                      <span className="inline-flex items-center gap-1.5"><GitFork className="size-3.5" aria-hidden="true" /> {repo.forks} forks</span>
                      <span>Pushed {repo.pushedAt ? relativeTime(repo.pushedAt) : '—'}</span>
                    </div>
                    <a href={repo.htmlUrl} target="_blank" rel="noreferrer" className="group mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-site-accent hover:text-site-ink">
                      Open repository <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </div>
                </Reveal>
              ) : null}

              <Reveal delay={0.18}>
                <div className="border-t border-site-line pt-6">
                  <h2 className="site-heading text-[22px] leading-snug text-site-ink">Need something like this?</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-site-ink2">Tell me about the system, the users and the deadline — I’ll reply within a day or two.</p>
                  <Link href="/contact" className={buttonClass('accent', 'default', 'mt-4 w-full')}>
                    Start a conversation <ArrowRight className="size-4" />
                  </Link>
                </div>
              </Reveal>
            </aside>
          </div>

          {next && next.slug !== project.slug ? (
            <Reveal className="mt-20 border-t border-site-line py-10" delay={0.05}>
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
            </Reveal>
          ) : null}
        </div>
      </article>
    </div>
  );
}
