'use client';

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronUp, SlidersHorizontal, X } from 'lucide-react';
import { ArchitectureDiagram } from '@/components/site/architecture-diagram';
import { ProjectCover } from '@/components/site/project-cover';
import { ProjectInlineDetail } from '@/components/site/project-inline-detail';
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

function statusTone(status: string) {
  if (status === 'LIVE') return 'border-[#2f7a57]/30 bg-[#2f7a57]/10 text-[#23603f]';
  if (status === 'SHIPPED') return 'border-[#a27e55]/35 bg-[#a27e55]/12 text-[#7c5d38]';
  if (status === 'PROTOTYPE') return 'border-[#a8701c]/35 bg-[#a8701c]/10 text-[#8a5a12]';
  return 'border-[rgba(28,27,25,0.16)] bg-[#f1ede4] text-[#7a756c]';
}

function StatusChip({ status }: { status: string }) {
  const label = status.charAt(0) + status.slice(1).toLowerCase();
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em]', statusTone(status))}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}

function isCategory(v: string | null): v is CategoryId {
  return v !== null && CATEGORIES.some((c) => c.id === v);
}

function isStack(v: string | null): v is string {
  return v !== null && STACK_FILTERS.some((s) => s.id === v);
}

export function ProjectsExplorer({ items }: { items: CatalogProject[] }) {
  const [category, setCategory] = useState<CategoryId>('all');
  const [stack, setStack] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [stackOpen, setStackOpen] = useState(false);
  const [restored, setRestored] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const scrollToDetails = useCallback((slug: string) => {
    const el = document.getElementById(`details-${slug}`);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, []);

  // Restore the previous selection (URL first, then the session copy kept when leaving for a case study)
  // and open a #slug deep link to a project's inline details.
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

    let nextExpanded: string | null = null;
    const hash = decodeURIComponent(window.location.hash.replace(/^#/, ''));
    const target = hash ? items.find((p) => p.slug === hash) : undefined;
    if (target) {
      nextExpanded = target.slug;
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
    setExpanded(nextExpanded);
    setRestored(true);
    if (nextExpanded) window.setTimeout(() => scrollToDetails(nextExpanded), 120);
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

  // Keep the #slug anchor in the URL in sync with the open inline details.
  useEffect(() => {
    if (!restored) return;
    const url = new URL(window.location.href);
    window.history.replaceState(null, '', `${url.pathname}${url.search}${expanded ? `#${expanded}` : ''}`);
  }, [expanded, restored]);

  // Follow hash changes (pasted URL, in-page link, back/forward) to open the matching project's details.
  useEffect(() => {
    const onHash = () => {
      const hash = decodeURIComponent(window.location.hash.replace(/^#/, ''));
      const target = hash ? items.find((p) => p.slug === hash) : undefined;
      if (!target) {
        setExpanded(null);
        return;
      }
      setCategory((prev) => (prev !== 'all' && !target.categories.includes(prev) ? 'all' : prev));
      setStack((prev) => (prev !== null && !stackMatches(target.stack, prev) ? null : prev));
      setExpanded(target.slug);
      window.setTimeout(() => scrollToDetails(target.slug), 120);
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onHash);
    };
  }, [items, scrollToDetails]);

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
  const gridItems = useMemo(() => (featured ? filtered.filter((p) => p.slug !== featured.slug) : filtered), [filtered, featured]);

  // Close the inline details when the active filters hide that project.
  useEffect(() => {
    if (expanded && !filtered.some((p) => p.slug === expanded)) setExpanded(null);
  }, [expanded, filtered]);

  const activeStackLabel = stack ? (STACK_FILTERS.find((s) => s.id === stack)?.label ?? stack) : null;

  const clearAll = useCallback(() => {
    setCategory('all');
    setStack(null);
    setStackOpen(false);
  }, []);

  const toggleDetails = useCallback(
    (slug: string) => {
      const next = expanded === slug ? null : slug;
      setExpanded(next);
      if (next) window.setTimeout(() => scrollToDetails(next), 80);
    },
    [expanded, scrollToDetails],
  );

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
                  'inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-all',
                  active ? pillActive : pillIdle,
                )}
              >
                {c.label}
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
              'inline-flex h-10 w-full items-center justify-between gap-2 rounded-full border px-4 text-[13px] font-semibold transition-all lg:w-auto lg:justify-center',
              stack ? pillActive : pillIdle,
            )}
          >
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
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
        <div className="mt-8 rounded-2xl border border-dashed border-[rgba(28,27,25,0.18)] bg-white/60 px-6 py-14 text-center" data-empty-state>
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
        <Fragment>
        <article
          id={featured.slug}
          data-featured={featured.slug}
          className="mt-8 grid scroll-mt-28 gap-7 overflow-hidden rounded-[26px] border border-[rgba(28,27,25,0.1)] bg-white p-5 shadow-[0_36px_80px_-52px_rgba(40,32,20,0.45)] sm:p-7 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-8 lg:p-8"
        >
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8a6a45]">
              <span>Featured case study</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#7a756c]">{featured.categories.map((c) => CATEGORY_LABEL[c]).join(' · ')}</span>
            </p>
            <h2 className="hero-serif mt-3 text-[34px] leading-[1.02] text-[#141518] sm:text-[42px]">{featured.title}</h2>
            <p className="site-heading mt-2 text-[17px] leading-[1.35] text-[#8a6a45] sm:text-[19px]">{featured.tagline}</p>
            <p className="mt-4 max-w-[58ch] text-[14.5px] leading-[1.7] text-[#4a473f]">{featured.summary}</p>

            {featured.shots.length > 0 ? (
              <div className="mt-6">
                <ScreenshotGallery
                  shots={featured.shots.map<GalleryShot>((s) => ({ id: s.id, url: s.url, caption: s.caption ?? '' }))}
                />
              </div>
            ) : null}

            <div className="mt-6 border-l-2 border-[#c9a97f] pl-4">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#7a756c]">My contribution</p>
              <p className="mt-1.5 max-w-[58ch] text-[14px] leading-[1.65] text-[#1c1b19]">{featured.contribution}</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {featured.liveUrl ? (
                <a href={featured.liveUrl} target="_blank" rel="noreferrer" className={ctaPrimary} data-action="live">
                  Live Demo <ArrowRight className="size-3.5" aria-hidden="true" />
                </a>
              ) : null}
              <button
                type="button"
                onClick={() => toggleDetails(featured.slug)}
                aria-expanded={expanded === featured.slug}
                aria-controls={expanded === featured.slug ? `details-${featured.slug}` : undefined}
                data-action="details"
                className={cn(
                  'inline-flex h-10 items-center justify-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold transition-colors',
                  expanded === featured.slug
                    ? 'border-[#141518] bg-[#141518] text-[#f7f4ee] hover:bg-[#2b2c30]'
                    : 'border-[rgba(28,27,25,0.2)] bg-white/60 text-[#1c1b19] hover:border-[#141518] hover:bg-white',
                )}
              >
                {expanded === featured.slug ? 'Hide Details' : 'View Details'}
                {expanded === featured.slug ? (
                  <ChevronUp className="size-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="size-3.5" aria-hidden="true" />
                )}
              </button>
              {featured.repoUrl ? (
                <a href={featured.repoUrl} target="_blank" rel="noreferrer" className={ctaOutline} data-action="github">
                  View on GitHub <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              ) : null}
              <Link href={`/projects/${featured.slug}`} className="inline-flex h-10 items-center gap-1.5 px-2 text-[13px] font-semibold text-[#1c1b19] underline decoration-[#c9a97f] decoration-2 underline-offset-[6px] transition-colors hover:text-[#8a6a45]" data-action="case-study">
                Read Case Study <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#7a756c]">
              <span className="size-1.5 rounded-full bg-[#a27e55]" aria-hidden="true" />
              System architecture flow
            </p>
            <div className="mt-3">
              <ArchitectureDiagram data={featured.architecture} autoPlay compact />
            </div>
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
              {featured.stack.map((t) => (
                <li key={t} className="rounded-full border border-[rgba(28,27,25,0.12)] bg-[#faf8f3] px-2.5 py-1 font-mono text-[11px] text-[#4a473f]">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </article>
        {expanded === featured.slug ? (
          <ProjectInlineDetail project={featured} onClose={() => setExpanded(null)} hideScreenshots className="mt-5" />
        ) : null}
        </Fragment>
      ) : null}

      {/* Catalogue grid */}
      {gridItems.length > 0 ? (
        <section aria-labelledby="selected-works" className="mt-14">
          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8a6a45]">Selected works</p>
              <h2 id="selected-works" className="hero-serif mt-1.5 text-[28px] leading-tight text-[#141518] sm:text-[34px]">
                All Selected Works
              </h2>
            </div>
            <p className="text-[13px] text-[#7a756c]">
              {filtered.length} project{filtered.length === 1 ? '' : 's'} in view
            </p>
          </div>

          <div className="mt-6 grid grid-flow-row-dense gap-5 sm:grid-cols-2 xl:grid-cols-3" data-project-grid>
            {gridItems.map((p) => {
              const thumb = p.shots[0];
              const open = expanded === p.slug;
              return (
                <Fragment key={p.slug}>
                <article
                  id={p.slug}
                  data-project-card={p.slug}
                  className="group flex scroll-mt-28 flex-col overflow-hidden rounded-[22px] border border-[rgba(28,27,25,0.1)] bg-white shadow-[0_24px_60px_-46px_rgba(40,32,20,0.4)] transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(162,126,85,0.45)] hover:shadow-[0_32px_70px_-40px_rgba(40,32,20,0.45)]"
                >
                  <Link href={`/projects/${p.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-[#f1ede4]" aria-label={`Open case study: ${p.title}`} tabIndex={-1}>
                    {thumb ? (
                      <Image
                        src={thumb.url}
                        alt={thumb.caption || `${p.title} screenshot`}
                        width={1280}
                        height={800}
                        sizes="(min-width: 1280px) 380px, (min-width: 640px) 46vw, 100vw"
                        className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <ProjectCover
                        title={p.title}
                        category={p.storedCategory}
                        seed={p.slug}
                        repoPath={p.githubRepo}
                        tech={p.stack}
                        className="size-full transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">{CATEGORY_LABEL[p.categories[0] ?? 'web']}</span>
                      <StatusChip status={p.status} />
                      {p.year ? <span className="font-mono text-[11px] text-[#7a756c]">{p.year}</span> : null}
                    </div>
                    <h3 className="site-heading mt-2.5 text-[21px] leading-[1.2] text-[#141518]">{p.title}</h3>
                    <p className="mt-1 text-[13px] font-medium leading-snug text-[#8a6a45]">{p.tagline}</p>
                    <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-[1.6] text-[#4a473f]">{p.summary}</p>
                    <p className="mt-3 truncate font-mono text-[11px] text-[#7a756c]" title={p.stack.join(' · ')}>
                      {p.stack.slice(0, 4).join(' · ')}
                      {p.stack.length > 4 ? ` +${p.stack.length - 4}` : ''}
                    </p>

                    <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-5">
                      {p.liveUrl ? (
                        <a href={p.liveUrl} target="_blank" rel="noreferrer" className={cn(ctaPrimary, 'h-9 px-3.5 text-[12.5px]')} data-action="live">
                          Live Demo <ArrowRight className="size-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => toggleDetails(p.slug)}
                        aria-expanded={open}
                        aria-controls={open ? `details-${p.slug}` : undefined}
                        data-action="details"
                        className={cn(
                          'inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-semibold transition-colors',
                          open
                            ? 'border-[#141518] bg-[#141518] text-[#f7f4ee]'
                            : 'border-[rgba(28,27,25,0.16)] text-[#1c1b19] hover:border-[#141518] hover:bg-[#141518] hover:text-[#f7f4ee]',
                        )}
                      >
                        {open ? 'Hide Details' : 'View Details'}
                        {open ? <ChevronUp className="size-3.5" aria-hidden="true" /> : <ChevronDown className="size-3.5" aria-hidden="true" />}
                      </button>
                      {p.repoUrl ? (
                        <a href={p.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#4a473f] transition-colors hover:text-[#141518]" data-action="github">
                          GitHub <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </article>
                {open ? (
                  <ProjectInlineDetail project={p} onClose={() => setExpanded(null)} className="sm:col-span-2 xl:col-span-3" />
                ) : null}
                </Fragment>
              );
            })}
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
