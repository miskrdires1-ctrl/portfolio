'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { ArchitectureDiagram } from '@/components/site/architecture-diagram';
import { ProjectCover } from '@/components/site/project-cover';
import { ScreenshotGallery, type GalleryShot } from '@/components/site/screenshot-gallery';
import {
  CATEGORIES,
  CATEGORY_LABEL,
  STACK_FILTERS,
  stackMatches,
  type CatalogProject,
  type CategoryId,
} from '@/lib/project-catalog';
import { cn } from '@/lib/utils';

const GITHUB_PROFILE = 'https://github.com/miskrdires1-ctrl';
const STORAGE_KEY = 'pf-projects-filter';

const pillActive = 'border-[#141518] bg-[#141518] text-[#f7f4ee] shadow-[0_10px_24px_-14px_rgba(20,21,24,0.7)]';
const pillIdle =
  'border-[rgba(28,27,25,0.16)] bg-white/70 text-[#4a473f] hover:border-[#141518] hover:bg-white hover:text-[#141518]';
const ctaPrimary =
  'inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#141518] px-4 text-[13px] font-semibold text-[#f7f4ee] transition-colors hover:bg-[#2b2c30]';
const ctaOutline =
  'inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[rgba(28,27,25,0.2)] bg-white/60 px-4 text-[13px] font-semibold text-[#1c1b19] transition-colors hover:border-[#141518] hover:bg-white';

function isCategory(v: string | null): v is CategoryId {
  return v !== null && CATEGORIES.some((c) => c.id === v);
}

function isStack(v: string | null): v is string {
  return v !== null && STACK_FILTERS.some((s) => s.id === v);
}

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

function WorkCard({
  project: p,
  variant,
  anchorId,
}: {
  project: CatalogProject;
  variant: 'carousel' | 'grid';
  anchorId?: string;
}) {
  const thumb = p.shots[0];
  const isGrid = variant === 'grid';
  return (
    <article
      id={anchorId}
      data-project-card={p.slug}
      className={cn(
        'group scroll-mt-28 rounded-[18px] border border-[rgba(28,27,25,0.1)] bg-white shadow-[0_22px_56px_-46px_rgba(40,32,20,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[rgba(162,126,85,0.45)] hover:shadow-[0_30px_64px_-42px_rgba(40,32,20,0.42)]',
        isGrid ? 'flex flex-col overflow-hidden' : 'flex w-[min(86vw,440px)] shrink-0 snap-start gap-4 p-3.5',
      )}
    >
      <Link
        href={`/projects/${p.slug}`}
        aria-label={`Open case study: ${p.title}`}
        tabIndex={-1}
        className={cn(
          'relative block shrink-0 overflow-hidden bg-[#f1ede4]',
          isGrid
            ? 'aspect-[16/10] w-full border-b border-[rgba(28,27,25,0.08)]'
            : 'aspect-[4/3] w-[122px] self-start rounded-[13px] border border-[rgba(28,27,25,0.08)] sm:w-[148px]',
        )}
      >
        {thumb ? (
          <Image
            src={thumb.url}
            alt={thumb.caption || `${p.title} screenshot`}
            width={1280}
            height={800}
            sizes={isGrid ? '(min-width: 1280px) 380px, (min-width: 640px) 46vw, 100vw' : '(min-width: 640px) 148px, 122px'}
            className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <ProjectCover
            title={p.title}
            category={p.storedCategory}
            seed={p.slug}
            repoPath={p.githubRepo}
            tech={p.stack}
            className="size-full transition-transform duration-500 group-hover:scale-[1.04]"
          />
        )}
      </Link>

      <div className={cn('min-w-0', isGrid ? 'flex flex-1 flex-col p-5' : 'flex flex-1 flex-col')}>
        <h3 className="site-heading text-[15.5px] leading-[1.25] text-[#141518] sm:text-[16.5px]">
          <Link href={`/projects/${p.slug}`} className="transition-colors hover:text-[#8a6a45]">
            {p.title}
          </Link>
        </h3>
        <p className="mt-1 text-[11.5px] font-medium leading-snug text-[#8a6a45]">{p.tagline}</p>

        {p.features.length > 0 ? (
          <ul className="mt-2.5 space-y-1 text-[11px] leading-[1.5] text-[#4a473f]" aria-label="Key features">
            {p.features.slice(0, 3).map((f) => (
              <li key={f} className="flex gap-1.5">
                <span aria-hidden="true" className="mt-[0.58em] size-1 shrink-0 rounded-full bg-[#8a6a45]" />
                <span className="line-clamp-2">{f}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1.5 pt-3">
          {p.liveUrl ? (
            <>
              <a
                href={p.liveUrl}
                target="_blank"
                rel="noreferrer"
                data-action="live"
                className="inline-flex h-7 items-center gap-1 rounded-full bg-[#141518] px-2.5 text-[11.5px] font-semibold text-[#f7f4ee] transition-colors hover:bg-[#2b2c30]"
              >
                Live Demo <ArrowRight className="size-3" aria-hidden="true" />
              </a>
              <span aria-hidden="true" className="text-[#b3a892]">
                ·
              </span>
            </>
          ) : null}
          <Link
            href={`/projects/${p.slug}`}
            data-action="details"
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1c1b19] transition-colors hover:text-[#8a6a45]"
          >
            Details <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ProjectsExplorer({ items }: { items: CatalogProject[] }) {
  const [category, setCategory] = useState<CategoryId>('all');
  const [stack, setStack] = useState<string | null>(null);
  const [stackOpen, setStackOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [arrows, setArrows] = useState({ prev: false, next: false });
  const [restored, setRestored] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const scrollToSlug = useCallback((slug: string) => {
    const el = document.getElementById(slug);
    if (!el) return;
    el.scrollIntoView({ behavior: scrollBehavior(), block: 'center', inline: 'center' });
  }, []);

  // Restore the previous selection (URL first, then the session copy kept when leaving for a case study)
  // and make sure a #slug deep link is visible before scrolling to it.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let nextCategory: CategoryId = 'all';
    let nextStack: string | null = null;
    const fromUrlCat = params.get('category');
    const fromUrlStack = params.get('stack');
    if (isCategory(fromUrlCat)) nextCategory = fromUrlCat;
    if (isStack(fromUrlStack)) nextStack = fromUrlStack;
    if (fromUrlCat === null && fromUrlStack === null) {
      try {
        const saved = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? 'null') as { category?: string; stack?: string | null } | null;
        if (saved) {
          const savedCategory = saved.category ?? null;
          const savedStack = saved.stack ?? null;
          if (isCategory(savedCategory)) nextCategory = savedCategory;
          if (isStack(savedStack)) nextStack = savedStack;
        }
      } catch {
        // sessionStorage unavailable — keep defaults
      }
    }

    const hash = decodeURIComponent(window.location.hash.replace(/^#/, ''));
    const target = hash ? items.find((p) => p.slug === hash) : undefined;
    if (target) {
      const hidden =
        (nextCategory !== 'all' && !target.categories.includes(nextCategory)) ||
        (nextStack !== null && !stackMatches(target.stack, nextStack));
      if (hidden) {
        nextCategory = 'all';
        nextStack = null;
      }
    }

    setCategory(nextCategory);
    setStack(nextStack);
    setRestored(true);
    if (target) window.setTimeout(() => scrollToSlug(target.slug), 150);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist the selection so returning from a case study restores it.
  useEffect(() => {
    if (!restored) return;
    const url = new URL(window.location.href);
    if (category === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', category);
    if (stack) url.searchParams.set('stack', stack);
    else url.searchParams.delete('stack');
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ category, stack }));
    } catch {
      // ignore storage failures
    }
  }, [category, stack, restored]);

  // Follow hash changes (pasted URL, in-page link, back/forward) to reveal and scroll to a project.
  useEffect(() => {
    const onHash = () => {
      const hash = decodeURIComponent(window.location.hash.replace(/^#/, ''));
      const target = hash ? items.find((p) => p.slug === hash) : undefined;
      if (!target) return;
      setCategory((prev) => (prev !== 'all' && !target.categories.includes(prev) ? 'all' : prev));
      setStack((prev) => (prev !== null && !stackMatches(target.stack, prev) ? null : prev));
      window.setTimeout(() => scrollToSlug(target.slug), 120);
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onHash);
    };
  }, [items, scrollToSlug]);

  useEffect(() => {
    if (!stackOpen) return;
    const onDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setStackOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStackOpen(false);
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [stackOpen]);

  const stackScoped = useMemo(() => (stack ? items.filter((p) => stackMatches(p.stack, stack)) : items), [items, stack]);
  const categoryScoped = useMemo(() => {
    if (category === 'all') return items;
    const cat = category;
    return items.filter((p) => p.categories.includes(cat));
  }, [items, category]);
  const filtered = useMemo(
    () => items.filter((p) => (category === 'all' || p.categories.includes(category)) && (!stack || stackMatches(p.stack, stack))),
    [items, category, stack],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: stackScoped.length };
    for (const c of CATEGORIES) {
      const cid = c.id;
      if (cid === 'all') continue;
      counts[cid] = stackScoped.filter((p) => p.categories.includes(cid)).length;
    }
    return counts;
  }, [stackScoped]);

  const stackCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of STACK_FILTERS) counts[s.id] = categoryScoped.filter((p) => stackMatches(p.stack, s.id)).length;
    return counts;
  }, [categoryScoped]);

  const featured = useMemo(() => filtered.find((p) => p.featured) ?? null, [filtered]);
  const carouselItems = useMemo(
    () => (featured ? filtered.filter((p) => p.slug !== featured.slug) : filtered),
    [filtered, featured],
  );

  const syncArrows = useCallback(() => {
    const el = carouselRef.current;
    if (!el) {
      setArrows((p) => (p.prev || p.next ? { prev: false, next: false } : p));
      return;
    }
    const max = el.scrollWidth - el.clientWidth;
    const prev = el.scrollLeft > 4;
    const next = max > 4 && el.scrollLeft < max - 4;
    setArrows((p) => (p.prev === prev && p.next === next ? p : { prev, next }));
  }, []);

  // Track carousel overflow so the prev/next controls and floating arrow stay truthful.
  useEffect(() => {
    if (showAll) return;
    const el = carouselRef.current;
    if (!el) {
      syncArrows();
      return;
    }
    syncArrows();
    el.addEventListener('scroll', syncArrows, { passive: true });
    window.addEventListener('resize', syncArrows);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncArrows) : null;
    ro?.observe(el);
    return () => {
      el.removeEventListener('scroll', syncArrows);
      window.removeEventListener('resize', syncArrows);
      ro?.disconnect();
    };
  }, [showAll, carouselItems.length, syncArrows]);

  // A new filter starts the carousel from the first card.
  useEffect(() => {
    carouselRef.current?.scrollTo({ left: 0 });
  }, [category, stack]);

  const scrollCarousel = useCallback((dir: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-project-card]');
    const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 16;
    const step = card ? card.offsetWidth + gap : Math.round(el.clientWidth * 0.8);
    el.scrollBy({ left: dir * step, behavior: scrollBehavior() });
  }, []);

  const activeStackLabel = stack ? (STACK_FILTERS.find((s) => s.id === stack)?.label ?? stack) : null;

  const clearAll = useCallback(() => {
    setCategory('all');
    setStack(null);
    setStackOpen(false);
  }, []);

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filter projects by category" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0">
          {CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                aria-pressed={active}
                data-filter-category={c.id}
                className={cn(
                  'inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-all',
                  active ? pillActive : pillIdle,
                )}
              >
                {c.id === 'all' ? 'All Projects' : c.label}
                <span className={cn('tabular font-mono text-[11.5px] font-medium', active ? 'text-[#f7f4ee]/70' : 'text-[#7a756c]')}>({categoryCounts[c.id] ?? 0})</span>
              </button>
            );
          })}
        </div>

        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setStackOpen((v) => !v)}
            aria-expanded={stackOpen}
            aria-haspopup="listbox"
            data-filter-stack-toggle
            className={cn(
              'inline-flex h-9 w-full items-center justify-between gap-2 rounded-full border px-4 text-[13px] font-semibold transition-all lg:w-auto lg:justify-center',
              stack
                ? pillActive
                : 'border-transparent bg-transparent text-[#4a473f] hover:border-[rgba(28,27,25,0.16)] hover:bg-white/70 hover:text-[#141518]',
            )}
          >
            {!stack ? <SlidersHorizontal className="size-3.5 lg:hidden" aria-hidden="true" /> : null}
            {activeStackLabel ? `Stack: ${activeStackLabel}` : 'Filter by Stack'}
            <ChevronDown className={cn('size-3.5 transition-transform', stackOpen && 'rotate-180')} aria-hidden="true" />
          </button>

          {stackOpen ? (
            <div
              role="listbox"
              aria-label="Filter by technology stack"
              className="absolute left-0 z-30 mt-2 w-[min(280px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[rgba(28,27,25,0.14)] bg-white p-1.5 shadow-[0_28px_60px_-28px_rgba(40,32,20,0.5)] lg:left-auto lg:right-0"
            >
              {STACK_FILTERS.map((s) => {
                const count = stackCounts[s.id] ?? 0;
                const active = stack === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    data-filter-stack={s.id}
                    onClick={() => {
                      setStack(active ? null : s.id);
                      setStackOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition-colors',
                      active ? 'bg-[#141518] text-[#f7f4ee]' : 'text-[#1c1b19] hover:bg-[#f1ede4]',
                    )}
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className={cn('grid size-4 place-items-center rounded-[5px] border', active ? 'border-[#f7f4ee]/50 bg-[#f7f4ee] text-[#141518]' : 'border-[rgba(28,27,25,0.2)] bg-white')}>
                        {active ? <Check className="size-3" aria-hidden="true" /> : null}
                      </span>
                      {s.label}
                    </span>
                    <span className={cn('tabular font-mono text-[11.5px]', active ? 'text-[#f7f4ee]/70' : count === 0 ? 'text-[#a39d91]' : 'text-[#7a756c]')}>{count}</span>
                  </button>
                );
              })}
              {stack ? (
                <button
                  type="button"
                  onClick={() => {
                    setStack(null);
                    setStackOpen(false);
                  }}
                  className="mt-1 flex w-full items-center gap-2 border-t border-[rgba(28,27,25,0.1)] px-3 py-2.5 text-left text-[12.5px] font-semibold text-[#8a6a45] hover:text-[#141518]"
                >
                  <X className="size-3.5" aria-hidden="true" /> Clear stack filter
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {(category !== 'all' || stack) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[12.5px] text-[#7a756c]">
          <span>Active filters:</span>
          {category !== 'all' ? (
            <button
              type="button"
              onClick={() => setCategory('all')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(28,27,25,0.14)] bg-white px-3 py-1 font-semibold text-[#1c1b19] transition-colors hover:border-[#141518]"
            >
              {CATEGORY_LABEL[category]} <X className="size-3" aria-hidden="true" />
            </button>
          ) : null}
          {activeStackLabel ? (
            <button
              type="button"
              onClick={() => setStack(null)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(28,27,25,0.14)] bg-white px-3 py-1 font-semibold text-[#1c1b19] transition-colors hover:border-[#141518]"
            >
              {activeStackLabel} <X className="size-3" aria-hidden="true" />
            </button>
          ) : null}
          <button type="button" onClick={clearAll} className="font-semibold text-[#8a6a45] underline decoration-[#8a6a45]/40 underline-offset-4 hover:text-[#141518]">
            Clear all
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[rgba(28,27,25,0.18)] bg-white/60 px-6 py-14 text-center" data-empty-state>
          <p className="site-heading text-[22px] text-[#1c1b19]">No projects match these filters</p>
          <p className="mx-auto mt-2 max-w-[46ch] text-[14px] leading-relaxed text-[#7a756c]">
            {activeStackLabel
              ? `Nothing in the catalogue is built with ${activeStackLabel}${category !== 'all' ? ` under ${CATEGORY_LABEL[category]}` : ''} yet.`
              : 'Try another category.'}
          </p>
          <button type="button" onClick={clearAll} className={cn(ctaPrimary, 'mt-5')}>
            Clear filters <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Featured case study */}
      {featured ? (
        <article
          id={featured.slug}
          data-featured={featured.slug}
          className={cn(
            'mt-6 grid scroll-mt-28 gap-7 overflow-hidden rounded-[20px] border border-[rgba(28,27,25,0.1)] bg-white p-5 shadow-[0_32px_76px_-54px_rgba(40,32,20,0.5)] sm:p-7 lg:gap-8 lg:p-8',
            featured.shots.length > 0
              ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)_minmax(0,1.15fr)]'
              : 'lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]',
          )}
        >
          <div className="flex min-w-0 flex-col">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8a6a45]">
              Featured case study <span className="mx-1 text-[#b3a892]" aria-hidden="true">·</span>
              <span className="text-[#7a756c]">{CATEGORY_LABEL[featured.categories[0] ?? 'web']}</span>
            </p>
            <h2 className="hero-serif mt-2.5 text-[27px] leading-[1.07] text-[#141518] sm:text-[31px] lg:text-[33px]">{featured.title}</h2>
            {featured.tagline ? <p className="mt-1.5 text-[14px] font-medium leading-snug text-[#8a6a45]">{featured.tagline}</p> : null}

            {featured.features.length > 0 ? (
              <ul className="mt-4 space-y-1.5 text-[13px] leading-[1.55] text-[#4a473f]" aria-label="Key features">
                {featured.features.slice(0, 3).map((f) => (
                  <li key={f} className="flex gap-2">
                    <span aria-hidden="true" className="mt-[0.6em] size-1 shrink-0 rounded-full bg-[#1c1b19]" />
                    <span className="line-clamp-2">{f}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 max-w-[58ch] text-[14px] leading-[1.65] text-[#4a473f]">{featured.summary}</p>
            )}

            <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
              {featured.liveUrl ? (
                <a href={featured.liveUrl} target="_blank" rel="noreferrer" className={ctaPrimary} data-action="live">
                  Live Demo <ArrowRight className="size-3.5" aria-hidden="true" />
                </a>
              ) : null}
              <Link href={`/projects/${featured.slug}`} className={ctaOutline} data-action="case-study">
                View Case Study <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {featured.shots.length > 0 ? (
            <div className="min-w-0" data-featured-screenshots>
              <p className="text-[12px] font-semibold text-[#1c1b19]">Screenshots</p>
              <div className="mt-3">
                <ScreenshotGallery
                  shots={featured.shots.slice(0, 2).map<GalleryShot>((s) => ({ id: s.id, url: s.url, caption: s.caption ?? '' }))}
                />
              </div>
            </div>
          ) : null}

          <div className="pf-featured-diagram flex min-w-0 flex-col" data-featured-diagram>
            <p className="text-[12px] font-semibold text-[#1c1b19]">System Architecture Flow</p>
            <div className="mt-3 flex flex-1 flex-col justify-between gap-3">
              <ArchitectureDiagram data={featured.architecture} autoPlay compact hideNotes />
              {featured.stack.length > 0 ? (
                <p className="font-mono text-[10.5px] leading-[1.6] text-[#7a756c]">{featured.stack.join(' · ')}</p>
              ) : null}
            </div>
          </div>
        </article>
      ) : null}

      {/* More selected works — horizontal carousel, with an in-page View All grid */}
      {carouselItems.length > 0 ? (
        <section aria-labelledby="more-works" className="mt-12" data-more-works>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="more-works" className="site-heading text-[21px] leading-tight text-[#141518] sm:text-[23px]">
              {featured ? 'More Selected Works' : 'Selected Works'}
            </h2>
            <div className="flex items-center gap-3">
              {!showAll ? (
                <div className="flex items-center gap-1.5" role="group" aria-label="Scroll project cards">
                  <button
                    type="button"
                    onClick={() => scrollCarousel(-1)}
                    disabled={!arrows.prev}
                    aria-label="Show previous projects"
                    data-carousel-prev
                    className="grid size-8 place-items-center rounded-full border border-[rgba(28,27,25,0.18)] text-[#1c1b19] transition-colors hover:border-[#141518] hover:bg-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[rgba(28,27,25,0.18)] disabled:hover:bg-transparent"
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarousel(1)}
                    disabled={!arrows.next}
                    aria-label="Show more projects"
                    data-carousel-next
                    className="grid size-8 place-items-center rounded-full border border-[rgba(28,27,25,0.18)] text-[#1c1b19] transition-colors hover:border-[#141518] hover:bg-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[rgba(28,27,25,0.18)] disabled:hover:bg-transparent"
                  >
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
              {!showAll ? <span aria-hidden="true" className="h-4 w-px bg-[rgba(28,27,25,0.14)]" /> : null}
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                aria-expanded={showAll}
                aria-controls="more-works-collection"
                data-view-all
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1c1b19] transition-colors hover:text-[#8a6a45]"
              >
                {showAll ? 'Show Less' : `View All (${filtered.length})`}
                <ArrowRight className={cn('size-3.5 transition-transform', showAll && '-rotate-90')} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div id="more-works-collection">
            {showAll ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" data-project-grid>
                {filtered.map((p) => (
                  <WorkCard key={p.slug} project={p} variant="grid" anchorId={p.slug === featured?.slug ? undefined : p.slug} />
                ))}
              </div>
            ) : (
              <div className="relative mt-5">
                <div
                  ref={carouselRef}
                  data-carousel
                  role="group"
                  aria-label="Selected works carousel"
                  tabIndex={0}
                  className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:gap-5 sm:px-0"
                >
                  {carouselItems.map((p) => (
                    <WorkCard key={p.slug} project={p} variant="carousel" anchorId={p.slug} />
                  ))}
                </div>
                {arrows.next ? (
                  <button
                    type="button"
                    onClick={() => scrollCarousel(1)}
                    aria-label="Scroll to more projects"
                    data-carousel-more
                    className="absolute right-1 top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-[rgba(28,27,25,0.14)] bg-white text-[#1c1b19] shadow-[0_16px_34px_-14px_rgba(40,32,20,0.5)] transition-transform hover:scale-105 sm:grid"
                  >
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </section>
      ) : null}

      {/* Summary */}
      <div className="mt-12 flex flex-col items-center gap-2 border-t border-[rgba(28,27,25,0.1)] pt-7 text-center">
        <p className="text-[13.5px] text-[#4a473f]" data-summary-line>
          Showing <span className="font-semibold text-[#141518]">{filtered.length}</span> of <span className="font-semibold text-[#141518]">{items.length}</span> Projects
        </p>
        <a href={GITHUB_PROFILE} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1c1b19] underline decoration-[#c9a97f] decoration-2 underline-offset-[6px] transition-colors hover:text-[#8a6a45]">
          Explore Full Catalogue on GitHub <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
