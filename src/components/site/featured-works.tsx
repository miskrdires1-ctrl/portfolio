'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { GithubIcon } from '@/components/site/github-icon';
import { ProjectCover } from '@/components/site/project-cover';
import { Reveal } from '@/components/site/reveal';
import { cn } from '@/lib/utils';

export type FeaturedWork = {
  slug: string;
  title: string;
  category: string;
  description: string;
  tech: string[];
  industry: string | null;
  liveUrl: string | null;
  repoUrl: string | null;
  shot: string | null;
};

const TABS = [
  { id: 'all', label: 'All Projects', match: () => true },
  { id: 'web', label: 'Web Apps', match: (w: FeaturedWork) => w.category === 'Web App' },
  { id: 'mobile', label: 'Mobile Apps', match: (w: FeaturedWork) => w.category === 'Android App' },
  { id: 'full', label: 'Full-Stack Systems', match: (w: FeaturedWork) => w.category === 'Full Stack' },
] as const;

type TabId = (typeof TABS)[number]['id'];

const PAGE_SIZE = 3;

function typeLabel(category: string) {
  if (category === 'Full Stack') return 'Full-Stack System';
  if (category === 'Android App') return 'Mobile App';
  return category;
}

function WorkCard({ work, index }: { work: FeaturedWork; index: number }) {
  return (
    <div className="fw-card h-full" style={{ '--i': index } as CSSProperties}>
      <article className="group relative flex h-full flex-col rounded-[20px] border border-white/[0.08] bg-[linear-gradient(180deg,rgba(18,32,28,0.86)_0%,rgba(9,17,14,0.95)_100%)] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:border-[rgba(134,243,189,0.34)] hover:shadow-[0_28px_70px_-30px_rgba(61,220,151,0.35)]">
      <Link
        href={`/projects/${work.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[16/10] overflow-hidden rounded-[13px] border border-white/[0.07] bg-[#07100d]"
      >
        {work.shot ? (
          <img
            src={work.shot}
            alt=""
            width={1280}
            height={800}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          />
        ) : (
          <ProjectCover
            title={work.title}
            category={work.category}
            seed={work.slug}
            tech={work.tech}
            className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          />
        )}
        <div className="fw-shot-fade pointer-events-none absolute inset-x-0 bottom-0 h-[38%]" aria-hidden="true" />
      </Link>

      <div className="flex flex-1 flex-col px-2.5 pb-2 pt-4 sm:px-3">
        <h3 className="text-[19px] font-semibold leading-snug tracking-[-0.015em] text-site-ink">
          <Link href={`/projects/${work.slug}`} className="transition-colors duration-200 hover:text-site-accent">
            {work.title}
          </Link>
        </h3>
        <p className="mt-1.5 text-[13.5px] leading-snug text-[#c3d2cc]">
          {typeLabel(work.category)}
          {work.industry ? (
            <>
              <span className="mx-1.5 text-white/25">·</span>
              <span className="text-[#86988f]">{work.industry}</span>
            </>
          ) : null}
        </p>
        <p className="mt-3 line-clamp-3 text-[14px] leading-[1.6] text-[#a9bab4]">{work.description}</p>

        {work.tech.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies used">
            {work.tech.slice(0, 4).map((t) => (
              <li
                key={t}
                className="rounded-full border border-white/[0.09] bg-white/[0.045] px-3 py-[6px] text-[12.5px] leading-none text-[#c6d4cf]"
              >
                {t}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
          {work.liveUrl ? (
            <a
              href={work.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="group/live inline-flex h-[38px] items-center gap-1.5 rounded-full border border-[rgba(61,220,151,0.38)] bg-[rgba(61,220,151,0.12)] px-4 text-[13.5px] font-medium text-[#9bf5cc] transition-all duration-200 hover:border-[rgba(134,243,189,0.65)] hover:bg-[rgba(61,220,151,0.2)] active:scale-[0.97]"
            >
              Live Demo
              <ArrowRight className="size-[15px] transition-transform duration-200 group-hover/live:translate-x-0.5" />
            </a>
          ) : (
            <Link
              href={`/projects/${work.slug}`}
              className="group/case inline-flex h-[38px] items-center gap-1.5 rounded-full border border-[rgba(61,220,151,0.38)] bg-[rgba(61,220,151,0.12)] px-4 text-[13.5px] font-medium text-[#9bf5cc] transition-all duration-200 hover:border-[rgba(134,243,189,0.65)] hover:bg-[rgba(61,220,151,0.2)] active:scale-[0.97]"
            >
              Case Study
              <ArrowRight className="size-[15px] transition-transform duration-200 group-hover/case:translate-x-0.5" />
            </Link>
          )}
          {work.repoUrl ? (
            <a
              href={work.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-[38px] items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.05] px-4 text-[13.5px] font-medium text-site-ink transition-all duration-200 hover:border-white/25 hover:bg-white/[0.09] active:scale-[0.97]"
            >
              <GithubIcon className="size-[15px]" /> GitHub
            </a>
          ) : null}
        </div>
      </div>
      </article>
    </div>
  );
}

export function FeaturedWorks({ works, githubUrl, repoCount }: { works: FeaturedWork[]; githubUrl: string; repoCount: number }) {
  const [tab, setTab] = useState<TabId>('all');
  const [page, setPage] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            io.disconnect();
          }
        }
      },
      { rootMargin: '0px 0px -70px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const activeTab = TABS.find((t) => t.id === tab) ?? TABS[0];
  const filtered = useMemo(() => works.filter(activeTab.match), [works, activeTab]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages - 1);
  const visible = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  function selectTab(id: TabId) {
    setTab(id);
    setPage(0);
  }

  return (
    <section className="relative isolate overflow-hidden pt-14 sm:pt-16 lg:pt-20" aria-labelledby="featured-works-heading">
      <div className="fw-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="fw-glow" aria-hidden="true" />
      <div className="fw-glow-bl" aria-hidden="true" />

      <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <Reveal className="max-w-[540px]">
            <p className="flex items-center gap-2.5 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#9fb3ab]">
              <span className="size-[7px] rounded-full bg-site-accent shadow-[0_0_12px_var(--site-glow-strong)]" aria-hidden="true" />
              Portfolio
            </p>
            <h2
              id="featured-works-heading"
              className="hero-serif mt-3.5 text-[38px] font-semibold leading-[1.04] tracking-[-0.015em] text-site-ink sm:text-[46px]"
            >
              Featured <span className="fw-title-accent">Works</span>
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.65] text-[#9fb2aa]">
              A curated selection of production-grade applications engineered for scalability, performance, and user
              experience.
            </p>
          </Reveal>

          <Reveal delay={0.08} className="lg:shrink-0">
            <div className="flex flex-col gap-4 lg:items-end">
              <div
                role="tablist"
                aria-label="Project categories"
                className="no-scrollbar flex items-center gap-6 overflow-x-auto border-b border-white/[0.07] sm:gap-7"
              >
                {TABS.map((t) => {
                  const active = t.id === tab;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      id={`fw-tab-${t.id}`}
                      aria-selected={active}
                      aria-controls="fw-panel"
                      onClick={() => selectTab(t.id)}
                      className={cn(
                        'relative shrink-0 whitespace-nowrap pb-3.5 text-[13.5px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent/50 sm:text-[14px]',
                        active ? 'text-site-accent' : 'text-[#93a59e] hover:text-site-ink',
                      )}
                    >
                      {t.label}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute inset-x-0 -bottom-px h-[2px] origin-left rounded-full bg-gradient-accent shadow-[0_0_10px_var(--site-glow-strong)] transition-transform duration-300 ease-out',
                          active ? 'scale-x-100' : 'scale-x-0',
                        )}
                      />
                    </button>
                  );
                })}
              </div>
              <Link
                href="/projects"
                className="inline-flex h-[46px] shrink-0 items-center justify-center gap-2 self-start rounded-full border border-white/[0.13] bg-white/[0.045] px-6 text-[14px] font-medium text-site-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgba(134,243,189,0.45)] hover:bg-[rgba(61,220,151,0.08)] active:translate-y-0 active:scale-[0.97] lg:self-end"
              >
                View All Projects <ArrowRight className="size-4" />
              </Link>
            </div>
          </Reveal>
        </div>

        <div
          ref={stageRef}
          id="fw-panel"
          role="tabpanel"
          aria-labelledby={`fw-tab-${tab}`}
          className={cn('fw-stage mt-10 sm:mt-12', inView && 'is-in')}
        >
          {visible.length > 0 ? (
            <div key={`${tab}:${safePage}`} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visible.map((work, i) => (
                <WorkCard key={work.slug} work={work} index={i} />
              ))}
            </div>
          ) : (
            <p className="fw-card rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center text-sm text-site-muted">
              No projects are published in this category yet.
            </p>
          )}

          {pages > 1 ? (
            <div className="mt-9 flex items-center justify-center gap-2.5" role="group" aria-label="Project pages">
              {Array.from({ length: pages }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPage(i)}
                  aria-label={`Show projects page ${i + 1} of ${pages}`}
                  aria-current={i === safePage ? 'true' : undefined}
                  className={cn(
                    'fw-dot h-[7px] rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent/50',
                    i === safePage ? 'w-7 bg-[#a9bab3]' : 'w-[7px] bg-white/15 hover:bg-white/35',
                  )}
                />
              ))}
            </div>
          ) : null}

          <div className="mt-8 flex justify-center">
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-1.5 text-[14px] text-[#9fb2aa] transition-colors duration-200 hover:text-site-ink"
            >
              {repoCount > 0
                ? `Explore all ${repoCount} public ${repoCount === 1 ? 'repository' : 'repositories'} on GitHub`
                : 'Explore more projects on GitHub'}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
