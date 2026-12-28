import Link from 'next/link';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { ArchitectureDiagram } from '@/components/site/architecture-diagram';
import { ScreenshotGallery, type GalleryShot } from '@/components/site/screenshot-gallery';
import { FLOW_TYPE_META, LAYER_META, nodeLayer, type ArchLayer } from '@/lib/architecture/types';
import { CATEGORY_LABEL, type CatalogProject } from '@/lib/project-catalog';
import { cn, formatDate, languageColor } from '@/lib/utils';

const btnPrimary =
  'inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#141518] px-4 text-[13px] font-semibold text-[#f7f4ee] transition-colors hover:bg-[#2b2c30]';
const btnOutline =
  'inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[rgba(28,27,25,0.2)] bg-white/60 px-4 text-[13px] font-semibold text-[#1c1b19] transition-colors hover:border-[#141518] hover:bg-white';
const eyebrow = 'text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8a6a45]';
const blockTitle = 'site-heading text-[22px] leading-tight text-[#141518]';
const softCard = 'rounded-xl border border-[rgba(28,27,25,0.1)] bg-[#faf8f3] p-4 sm:p-5';

export function ProjectInlineDetail({
  project: p,
  onClose,
  hideScreenshots = false,
  className,
}: {
  project: CatalogProject;
  onClose: () => void;
  hideScreenshots?: boolean;
  className?: string;
}) {
  const arch = p.architecture;
  const nodeLabels = new Map(arch.nodes.map((n) => [n.id, n.label]));
  const layersPresent = Array.from(new Set(arch.nodes.map(nodeLayer))) as ArchLayer[];
  const paragraphs = p.description
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);
  const shots: GalleryShot[] = p.shots.map((s) => ({ id: s.id, url: s.url, caption: s.caption ?? '' }));
  const archNotes = arch.notes ?? [];

  return (
    <section
      id={`details-${p.slug}`}
      data-inline-detail={p.slug}
      aria-label={`${p.title} — project details`}
      className={cn(
        'scroll-mt-28 overflow-hidden rounded-[26px] border border-[rgba(28,27,25,0.1)] bg-white shadow-[0_36px_80px_-52px_rgba(40,32,20,0.45)]',
        className,
      )}
    >
      <header className="border-b border-[rgba(28,27,25,0.09)] px-5 pb-5 pt-5 sm:px-7 sm:pb-6 sm:pt-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className={cn('flex flex-wrap items-center gap-x-2 gap-y-1', eyebrow)}>
              <span>Project details</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono normal-case tracking-normal text-[#7a756c]">#{p.slug}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#7a756c]">{p.categories.map((c) => CATEGORY_LABEL[c]).join(' · ')}</span>
            </p>
            <h3 className="hero-serif mt-2 text-[28px] leading-[1.04] text-[#141518] sm:text-[36px]">{p.title}</h3>
            <p className="site-heading mt-1.5 text-[16px] leading-[1.35] text-[#8a6a45] sm:text-[18px]">{p.tagline}</p>
            <p className="mt-3 max-w-[68ch] text-[14.5px] leading-[1.7] text-[#4a473f]">{p.summary}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {p.liveUrl ? (
              <a href={p.liveUrl} target="_blank" rel="noreferrer" className={btnPrimary} data-action="live">
                Live Demo <ArrowRight className="size-3.5" aria-hidden="true" />
              </a>
            ) : null}
            <Link href={`/projects/${p.slug}`} className={btnOutline} data-action="case-study">
              Read Full Case Study <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
            {p.repoUrl ? (
              <a href={p.repoUrl} target="_blank" rel="noreferrer" className={btnOutline} data-action="github">
                GitHub <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              aria-label={`Hide details for ${p.title}`}
              data-inline-close
              className="inline-flex size-10 items-center justify-center rounded-full border border-[rgba(28,27,25,0.16)] text-[#4a473f] transition-colors hover:border-[#141518] hover:text-[#141518]"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-px border-b border-[rgba(28,27,25,0.09)] bg-[rgba(28,27,25,0.08)] sm:grid-cols-4">
        <div className="bg-[#faf8f3] px-4 py-3.5 sm:px-5">
          <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7a756c]">Role</dt>
          <dd className="mt-1 text-[14px] font-semibold text-[#1c1b19]">{p.role || 'Design, build & ship'}</dd>
        </div>
        <div className="bg-[#faf8f3] px-4 py-3.5 sm:px-5">
          <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7a756c]">Primary language</dt>
          <dd className="mt-1 flex items-center gap-2 text-[14px] font-semibold text-[#1c1b19]">
            {p.language ? (
              <>
                <span className="size-2.5 rounded-full" style={{ background: languageColor(p.language) }} aria-hidden="true" /> {p.language}
              </>
            ) : (
              'Multi-language'
            )}
          </dd>
        </div>
        <div className="bg-[#faf8f3] px-4 py-3.5 sm:px-5">
          <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7a756c]">Last commit</dt>
          <dd className="mt-1 text-[14px] font-semibold text-[#1c1b19]">{p.pushedAt ? formatDate(p.pushedAt) : '—'}</dd>
        </div>
        <div className="bg-[#faf8f3] px-4 py-3.5 sm:px-5">
          <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7a756c]">{p.apkCount > 0 ? 'Android builds' : 'Year'}</dt>
          <dd className="tabular mt-1 text-[14px] font-semibold text-[#1c1b19]">{p.apkCount > 0 ? p.apkCount : (p.year ?? '—')}</dd>
        </div>
      </dl>

      <div className="px-5 py-6 sm:px-7 sm:py-7 lg:px-8">
        {/* Architecture */}
        <section aria-labelledby={`arch-title-${p.slug}`} data-inline-architecture>
          <div className="flex flex-col items-start justify-between gap-3 lg:flex-row lg:items-end">
            <div className="max-w-[64ch]">
              <p className={eyebrow}>Architecture</p>
              <h4 id={`arch-title-${p.slug}`} className="hero-serif mt-1.5 text-[24px] leading-[1.1] text-[#141518] sm:text-[30px]">
                {arch.title}
              </h4>
              <p className="mt-2 text-[14px] leading-[1.65] text-[#4a473f]">{arch.summary}</p>
            </div>
            {layersPresent.length > 0 ? (
              <ul className="flex flex-wrap gap-2" aria-label="Component layers in this diagram">
                {layersPresent.map((layer) => (
                  <li key={layer} className={`arch-layer-badge arch-layer-${layer}`} title={LAYER_META[layer].description}>
                    {LAYER_META[layer].label}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="mt-5" data-inline-diagram>
            <ArchitectureDiagram data={arch} hideNotes />
          </div>

          {archNotes.length > 0 ? (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {archNotes.map((note, i) => (
                <li key={i} className="flex items-start gap-2.5 rounded-lg border border-[rgba(28,27,25,0.09)] bg-[#faf8f3] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#4a473f]">
                  <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[#a27e55]" aria-hidden="true" />
                  {note}
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <div className="mt-9 grid gap-9 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-9 lg:col-span-8">
            {shots.length > 0 && !hideScreenshots ? (
              <section aria-labelledby={`shots-${p.slug}`}>
                <h4 id={`shots-${p.slug}`} className={blockTitle}>
                  Screenshots
                </h4>
                <p className="mt-1.5 text-[13px] text-[#7a756c]">Captured from the running product. Select any image to enlarge.</p>
                <div className="mt-4">
                  <ScreenshotGallery shots={shots} />
                </div>
              </section>
            ) : null}

            {paragraphs.length > 0 ? (
              <section aria-labelledby={`overview-${p.slug}`}>
                <h4 id={`overview-${p.slug}`} className={blockTitle}>
                  Overview
                </h4>
                <div className="site-prose mt-3 max-w-[68ch] text-[15px]">
                  {paragraphs.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </section>
            ) : null}

            {p.problem || p.approach ? (
              <section aria-labelledby={`problem-${p.slug}`}>
                <h4 id={`problem-${p.slug}`} className={blockTitle}>
                  Problem &amp; solution
                </h4>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {p.problem ? (
                    <div className={softCard}>
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">The problem</p>
                      <p className="mt-2 text-[14px] leading-[1.7] text-[#4a473f]">{p.problem}</p>
                    </div>
                  ) : null}
                  {p.approach ? (
                    <div className={softCard}>
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">The approach</p>
                      <p className="mt-2 text-[14px] leading-[1.7] text-[#4a473f]">{p.approach}</p>
                    </div>
                  ) : null}
                </div>
              </section>
            ) : null}

            {p.features.length > 0 ? (
              <section aria-labelledby={`features-${p.slug}`}>
                <h4 id={`features-${p.slug}`} className={blockTitle}>
                  Main features
                </h4>
                <ul className="mt-3 border-t border-[rgba(28,27,25,0.1)]">
                  {p.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-4 border-b border-[rgba(28,27,25,0.07)] py-3.5">
                      <span className="mt-0.5 w-6 shrink-0 font-mono text-[11.5px] text-[#a27e55]">{String(i + 1).padStart(2, '0')}</span>
                      <span className="text-[14.5px] leading-[1.65] text-[#4a473f]">{f}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section aria-labelledby={`contribution-${p.slug}`}>
              <h4 id={`contribution-${p.slug}`} className={blockTitle}>
                My role &amp; contributions
              </h4>
              <div className="mt-3 rounded-xl border border-[rgba(28,27,25,0.1)] border-l-2 border-l-[#c9a97f] bg-[#faf8f3] p-4 sm:p-5">
                {p.role ? (
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#7a756c]">Role · {p.role}</p>
                ) : null}
                <p className="mt-2 max-w-[64ch] text-[15px] leading-[1.7] text-[#4a473f]">{p.contribution}</p>
              </div>
            </section>

            {arch.flows.length > 0 ? (
              <section aria-labelledby={`workflow-${p.slug}`}>
                <h4 id={`workflow-${p.slug}`} className={blockTitle}>
                  System workflow
                </h4>
                <p className="mt-1.5 max-w-[62ch] text-[13.5px] leading-relaxed text-[#7a756c]">
                  Each operational flow step by step — the same flows that animate in the diagram above.
                </p>
                <div className="mt-4 grid gap-4" data-inline-workflow>
                  {arch.flows.map((flow, fi) => {
                    const meta = FLOW_TYPE_META[flow.type];
                    return (
                      <article key={flow.id} className={softCard} data-inline-flow={flow.id}>
                        <header className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                          <span className="font-mono text-[11px] font-semibold text-[#a27e55]">{String(fi + 1).padStart(2, '0')}</span>
                          <h5 className="site-heading text-[18px] leading-tight text-[#141518]">{flow.name}</h5>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(28,27,25,0.12)] px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#4a473f]">
                            <span className="size-1.5 rounded-full" style={{ background: meta.color }} aria-hidden="true" />
                            {meta.label}
                          </span>
                          <span className="ml-auto font-mono text-[11px] text-[#7a756c]">{flow.steps.length} steps</span>
                        </header>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-[#4a473f]">{flow.summary}</p>
                        <ol className="mt-3.5 space-y-3">
                          {flow.steps.map((s, si) => (
                            <li key={si} className="flex gap-3">
                              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-[rgba(28,27,25,0.14)] font-mono text-[10px] font-semibold text-[#4a473f]">
                                {si + 1}
                              </span>
                              <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] font-semibold text-[#1c1b19]">
                                  {s.title}
                                  {nodeLabels.get(s.node) ? (
                                    <span className="rounded-full bg-[rgba(201,169,127,0.16)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8a6a45]">
                                      {nodeLabels.get(s.node)}
                                    </span>
                                  ) : null}
                                </p>
                                <p className="mt-0.5 text-[13px] leading-[1.65] text-[#4a473f]">{s.detail}</p>
                              </div>
                            </li>
                          ))}
                        </ol>
                      </article>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {p.decisions.length > 0 ? (
              <section aria-labelledby={`decisions-${p.slug}`}>
                <h4 id={`decisions-${p.slug}`} className={blockTitle}>
                  Challenges &amp; engineering decisions
                </h4>
                <ul className="mt-4 grid gap-3.5">
                  {p.decisions.map((d, i) => (
                    <li key={i} className={softCard}>
                      <p className="flex items-start gap-3 text-[15px] font-semibold leading-snug text-[#1c1b19]">
                        <span className="mt-0.5 font-mono text-[11.5px] font-medium text-[#a27e55]">{String(i + 1).padStart(2, '0')}</span>
                        {d.title}
                      </p>
                      <p className="mt-1.5 pl-[2.05rem] text-[14px] leading-[1.7] text-[#4a473f]">{d.detail}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <aside className="space-y-7 lg:col-span-4">
            {p.stack.length > 0 ? (
              <div>
                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#7a756c]">Stack</h4>
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies">
                  {p.stack.map((t) => (
                    <li key={t} className="rounded-full border border-[rgba(28,27,25,0.12)] bg-[#faf8f3] px-2.5 py-1 font-mono text-[11px] text-[#4a473f]">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className={softCard} data-inline-more>
              <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#7a756c]">Go deeper</h4>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#4a473f]">
                The full case study adds the complete screenshot set, verified GitHub activity, deployment details and Android build downloads.
              </p>
              <Link href={`/projects/${p.slug}`} className={cn(btnPrimary, 'mt-4 w-full')} data-goto="case-study">
                Read Full Case Study <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <p className="mt-3 text-center font-mono text-[11px] text-[#7a756c]">/projects/{p.slug}</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
