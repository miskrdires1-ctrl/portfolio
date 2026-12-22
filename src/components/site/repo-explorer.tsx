'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ExternalLink, FolderGit2, Search, Star, GitFork, X } from 'lucide-react';
import { Input, Select } from '@/components/ui/field';
import { languageColor, relativeTime } from '@/lib/utils';

export type RepoRow = {
  fullName: string;
  name: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stars: number;
  forks: number;
  pushedAt: string | null;
  readmeExcerpt: string | null;
  projectSlug: string | null;
  isProfile: boolean;
};

const FIELD_DARK = 'border-site-line bg-site-panel2 text-site-ink placeholder:text-site-muted focus:border-site-accent focus:ring-site-accent/15';

export function RepoExplorer({ repos }: { repos: RepoRow[] }) {
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState('all');
  const [sort, setSort] = useState<'updated' | 'name' | 'stars'>('updated');

  const languages = useMemo(() => {
    const set = new Set<string>();
    for (const r of repos) if (r.language) set.add(r.language);
    return Array.from(set).sort();
  }, [repos]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = repos.filter((r) => {
      if (language !== 'all' && r.language !== language) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        (r.description ?? '').toLowerCase().includes(q) ||
        r.topics.some((t) => t.toLowerCase().includes(q)) ||
        (r.language ?? '').toLowerCase().includes(q)
      );
    });
    return list.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'stars') return b.stars - a.stars || a.name.localeCompare(b.name);
      return new Date(b.pushedAt ?? 0).getTime() - new Date(a.pushedAt ?? 0).getTime();
    });
  }, [repos, query, language, sort]);

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-2xl border border-site-line bg-site-panel p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-site-muted" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search repositories by name, description, topic or language…"
            className={`pl-9 ${FIELD_DARK}`}
            aria-label="Search repositories"
          />
        </div>
        <div className="flex gap-2">
          <Select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Filter by language" className={`sm:w-40 ${FIELD_DARK}`}>
            <option value="all">All languages</option>
            {languages.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort repositories" className={`sm:w-44 ${FIELD_DARK}`}>
            <option value="updated">Recently updated</option>
            <option value="name">Name (A–Z)</option>
            <option value="stars">Most stars</option>
          </Select>
        </div>
      </div>

      <p className="mt-3 text-xs text-site-muted" aria-live="polite">
        Showing <span className="font-semibold text-site-ink">{filtered.length}</span> of {repos.length} public repositories
        {query || language !== 'all' ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setLanguage('all');
            }}
            className="ml-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-site-accent hover:bg-site-accent-soft"
          >
            <X className="size-3" /> Clear filters
          </button>
        ) : null}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-site-line bg-site-panel/50 px-6 py-12 text-center">
          <FolderGit2 className="mx-auto size-8 text-site-muted" />
          <p className="mt-3 text-sm font-semibold text-site-ink">No repositories match those filters</p>
          <p className="mt-1 text-sm text-site-muted">Try another keyword or reset the language filter.</p>
        </div>
      ) : (
        <ul className="mt-4 grid gap-3">
          {filtered.map((repo) => (
            <li key={repo.fullName} className="rounded-2xl border border-site-line bg-site-panel p-4 transition-colors hover:border-site-accent/45 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <FolderGit2 className="size-4 text-site-muted" aria-hidden="true" />
                    <a href={repo.htmlUrl} target="_blank" rel="noreferrer" className="font-mono text-[15px] font-semibold text-site-ink transition-colors hover:text-site-accent">
                      {repo.fullName}
                    </a>
                    <span className="rounded-full border border-site-line bg-site-panel2 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-site-muted">Public</span>
                    {repo.projectSlug ? (
                      <Link
                        href={`/projects/${repo.projectSlug}`}
                        className="rounded-full border border-site-accent/30 bg-site-accent-soft px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-site-accent hover:bg-site-accent hover:text-site-accent-ink"
                      >
                        Case study
                      </Link>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-site-ink2">{repo.description || 'No description provided in the repository.'}</p>
                  {repo.readmeExcerpt ? <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-site-muted">{repo.readmeExcerpt}</p> : null}
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-site-muted">
                    {repo.language ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full" style={{ background: languageColor(repo.language) }} />
                        {repo.language}
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1">
                      <Star className="size-3.5" /> {repo.stars}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="size-3.5" /> {repo.forks}
                    </span>
                    <span>Updated {relativeTime(repo.pushedAt)}</span>
                    {repo.topics.slice(0, 4).map((t) => (
                      <span key={t} className="rounded-md bg-site-panel2 px-1.5 py-0.5 font-mono text-[11px] text-site-ink2">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {repo.homepage ? (
                    <a
                      href={repo.homepage}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-site-accent/40 px-3 text-xs font-semibold text-site-accent transition-colors hover:bg-site-accent hover:text-site-accent-ink"
                    >
                      Live app <ArrowUpRight className="size-3.5" />
                    </a>
                  ) : null}
                  <a
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-site-line bg-site-panel2 px-3 text-xs font-semibold text-site-ink2 transition-colors hover:border-site-accent/50 hover:text-site-ink"
                  >
                    GitHub <ExternalLink className="size-3.5" />
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
