'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Download, Package, Search, ShieldCheck, Smartphone, X, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input, Select } from '@/components/ui/field';
import { CopyButton } from '@/components/site/copy-button';
import { formatBytes, formatDate, formatMonth, shortSha } from '@/lib/utils';

export type ApkRow = {
  id: string;
  releaseId: string;
  releaseName: string;
  tagName: string;
  releaseUrl: string | null;
  releaseNotes: string | null;
  publishedAt: string | null;
  prerelease: boolean;
  repoFullName: string;
  featured: boolean;
  projectSlug: string | null;
  name: string;
  appName: string | null;
  packageName: string | null;
  versionName: string | null;
  versionCode: number | null;
  builtAt: string | null;
  size: number;
  sha256: string | null;
  downloadUrl: string;
  notes: string | null;
  pinned: boolean;
  downloadCount: number;
};

type ReleaseGroup = {
  releaseId: string;
  releaseName: string;
  tagName: string;
  releaseUrl: string | null;
  releaseNotes: string | null;
  publishedAt: string | null;
  prerelease: boolean;
  repoFullName: string;
  featured: boolean;
  projectSlug: string | null;
  assets: ApkRow[];
};

export function ApkLibrary({ assets, compact = false }: { assets: ApkRow[]; compact?: boolean }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('all');
  const [sort, setSort] = useState<'newest' | 'name' | 'size'>('newest');

  const groups = useMemo(() => {
    const map = new Map<string, ReleaseGroup>();
    for (const a of assets) {
      const g = map.get(a.releaseId) ?? {
        releaseId: a.releaseId,
        releaseName: a.releaseName,
        tagName: a.tagName,
        releaseUrl: a.releaseUrl,
        releaseNotes: a.releaseNotes,
        publishedAt: a.publishedAt,
        prerelease: a.prerelease,
        repoFullName: a.repoFullName,
        featured: a.featured,
        projectSlug: a.projectSlug,
        assets: [],
      };
      g.assets.push(a);
      map.set(a.releaseId, g);
    }
    const list = Array.from(map.values()).map((g) => ({
      ...g,
      assets: g.assets.sort((x, y) => {
        if (x.pinned !== y.pinned) return x.pinned ? -1 : 1;
        return (x.appName ?? x.name).localeCompare(y.appName ?? y.name);
      }),
    }));
    return list.sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return new Date(b.publishedAt ?? 0).getTime() - new Date(a.publishedAt ?? 0).getTime();
    });
  }, [assets]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups
      .filter((g) => group === 'all' || g.releaseId === group)
      .map((g) => {
        let list = g.assets.filter((a) => {
          if (!q) return true;
          return [a.name, a.appName, a.packageName, a.versionName, g.tagName, g.releaseName, g.repoFullName, a.notes]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(q));
        });
        if (sort === 'name') list = [...list].sort((x, y) => (x.appName ?? x.name).localeCompare(y.appName ?? y.name));
        if (sort === 'size') list = [...list].sort((x, y) => y.size - x.size);
        if (sort === 'newest') list = [...list].sort((x, y) => new Date(y.builtAt ?? y.publishedAt ?? 0).getTime() - new Date(x.builtAt ?? x.publishedAt ?? 0).getTime());
        return { ...g, assets: list };
      })
      .filter((g) => g.assets.length > 0);
  }, [groups, query, group, sort]);

  const matchCount = filteredGroups.reduce((n, g) => n + g.assets.length, 0);

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-3 shadow-card sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search APKs by app, package, version or filename…"
            className="pl-9"
            aria-label="Search APKs"
          />
        </div>
        <div className="flex gap-2">
          <Select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Filter by release" className="sm:w-64">
            <option value="all">All releases ({groups.length})</option>
            {groups.map((g) => (
              <option key={g.releaseId} value={g.releaseId}>
                {g.tagName} · {g.repoFullName.split('/')[1]}
              </option>
            ))}
          </Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort APKs" className="sm:w-40">
            <option value="newest">Newest first</option>
            <option value="name">Name (A–Z)</option>
            <option value="size">Largest first</option>
          </Select>
        </div>
      </div>

      <p className="mt-3 text-xs text-muted" aria-live="polite">
        Showing <span className="font-semibold text-ink-soft">{matchCount}</span> of {assets.length} APK files in {filteredGroups.length} release
        {filteredGroups.length === 1 ? '' : 's'}
        {query || group !== 'all' ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setGroup('all');
            }}
            className="ml-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-brand-700 hover:bg-brand-50"
          >
            <X className="size-3" /> Clear filters
          </button>
        ) : null}
      </p>

      {filteredGroups.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-line-strong bg-white/60 px-6 py-12 text-center">
          <Smartphone className="mx-auto size-8 text-faint" />
          <p className="mt-3 text-sm font-semibold text-ink">No APK matches that search</p>
          <p className="mt-1 text-sm text-muted">Try the app name, package id (for example com.example.qrattendancemanager) or a version number.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          {filteredGroups.map((g) => (
            <section key={g.releaseId} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <header className="flex flex-col gap-2 border-b border-line bg-canvas/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[13px] font-semibold text-ink">{g.tagName}</span>
                    <Badge variant="outline">{g.repoFullName.split('/')[1]}</Badge>
                    {g.prerelease ? <Badge variant="warn">Pre-release</Badge> : null}
                    {g.featured ? <Badge variant="brand">Featured</Badge> : null}
                  </div>
                  <p className="mt-1 text-sm font-medium text-ink-soft">{g.releaseName}</p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs text-muted">
                  <span>{g.assets.length} APK{g.assets.length === 1 ? '' : 's'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDate(g.publishedAt)}</span>
                  {g.releaseUrl ? (
                    <a href={g.releaseUrl} target="_blank" rel="noreferrer" className="rounded-md border border-line bg-white px-2 py-1 font-medium text-ink-soft hover:border-line-strong hover:text-ink">
                      GitHub release
                    </a>
                  ) : null}
                  {g.projectSlug ? (
                    <Link href={`/projects/${g.projectSlug}`} className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold text-brand-700 hover:bg-brand-50">
                      Case study <ArrowRight className="size-3.5" />
                    </Link>
                  ) : null}
                </div>
              </header>

              <ul className="divide-y divide-line">
                {g.assets.map((a) => (
                  <li key={a.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-gradient-to-br from-brand-50 to-white text-brand-700">
                        <Package className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{a.appName || a.name}</p>
                          {a.versionName ? <Badge variant="brand">v{a.versionName}</Badge> : null}
                          {a.versionCode !== null ? <span className="font-mono text-[11px] text-faint">code {a.versionCode}</span> : null}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                          {a.packageName ? <span className="font-mono text-ink-soft">{a.packageName}</span> : null}
                          <span className="font-mono">{a.name}</span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                          <span className="tabular font-semibold text-ink-soft">{formatBytes(a.size)}</span>
                          <span>Built {a.builtAt ? formatDate(a.builtAt, { day: false }) : formatMonth((a.publishedAt ?? '').slice(0, 7))}</span>
                          {a.downloadCount > 0 ? <span>{a.downloadCount} GitHub downloads</span> : null}
                          {a.sha256 ? (
                            <span className="inline-flex items-center gap-1.5" title={a.sha256}>
                              <ShieldCheck className="size-3.5 text-positive-600" aria-hidden="true" />
                              <span className="font-mono">SHA-256 {shortSha(a.sha256)}</span>
                              <CopyButton value={a.sha256} label="Copy hash" className="h-6" />
                            </span>
                          ) : null}
                        </div>
                        {a.notes && !compact ? <p className="mt-1.5 text-xs leading-relaxed text-muted">{a.notes}</p> : null}
                      </div>
                    </div>
                    <a
                      href={a.downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                      download
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(10,102,194,0.85)] transition-colors hover:bg-brand-700"
                      aria-label={`Download ${a.appName || a.name}${a.versionName ? ` version ${a.versionName}` : ''} (${formatBytes(a.size)})`}
                    >
                      <Download className="size-4" /> Download APK
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
