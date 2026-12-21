import 'server-only';
import { prisma } from './prisma';
import { stripMarkdown } from './utils';

const API = 'https://api.github.com';

type GhUser = {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
};

type GhRepo = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  size: number;
  default_branch: string | null;
  archived: boolean;
  fork: boolean;
  license: { spdx_id?: string | null } | null;
  created_at: string;
  pushed_at: string | null;
  updated_at: string | null;
};

type GhAsset = {
  id: number;
  name: string;
  label: string | null;
  size: number;
  content_type: string | null;
  digest: string | null;
  download_count: number;
  browser_download_url: string;
  updated_at: string;
};

type GhRelease = {
  id: number;
  tag_name: string;
  name: string | null;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  html_url: string;
  published_at: string | null;
  created_at: string;
  assets: GhAsset[];
};

type ManifestAsset = {
  name?: string;
  downloadUrl?: string;
  note?: string;
  label?: string;
  package?: string;
  versionName?: string;
  versionCode?: string | number;
  built?: string;
  sha256?: string;
};

export class GitHubError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function gh<T>(path: string, token: string | null, accept = 'application/vnd.github+json'): Promise<T> {
  const res = await fetch(path.startsWith('http') ? path : `${API}${path}`, {
    headers: {
      Accept: accept,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'portfolio-sync',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    const remaining = res.headers.get('x-ratelimit-remaining');
    const hint = remaining === '0' ? ' (rate limit reached — add GITHUB_TOKEN to raise it)' : '';
    throw new GitHubError(`GitHub ${res.status} on ${path.replace(API, '')}${hint}`, res.status);
  }
  return (await res.json()) as T;
}

async function ghText(path: string, token: string | null): Promise<string | null> {
  try {
    return await gh<string>(path, token, 'application/vnd.github.raw+json');
  } catch {
    return null;
  }
}

export type SyncSummary = {
  ok: boolean;
  username: string;
  repos: number;
  releases: number;
  assets: number;
  warnings: string[];
  error?: string;
  durationMs: number;
};

function parseVersion(...candidates: (string | null | undefined)[]): string | undefined {
  for (const c of candidates) {
    if (!c) continue;
    const m = /v?(\d+\.\d+(?:\.\d+)?)/i.exec(c);
    if (m) return m[1];
  }
  return undefined;
}

function parseBuilt(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? `${value}:00Z` : value;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

async function loadManifest(username: string): Promise<Map<string, ManifestAsset>> {
  const map = new Map<string, ManifestAsset>();
  try {
    const res = await fetch(`https://raw.githubusercontent.com/${username}/school-apks/HEAD/apks.json`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return map;
    const data = (await res.json()) as { releases?: { assets?: ManifestAsset[] }[] };
    for (const rel of data.releases ?? []) {
      for (const asset of rel.assets ?? []) {
        if (asset.downloadUrl) map.set(asset.downloadUrl, asset);
        if (asset.name) map.set(`name:${asset.name}`, asset);
      }
    }
  } catch {
    // Manifest enrichment is best-effort; assets still sync without it.
  }
  return map;
}

/**
 * Pulls public repositories, languages, descriptions, update dates and releases/assets
 * from the GitHub REST API into Postgres. Admin flags (hidden, pinned, notes) are preserved.
 */
export async function syncGithub(opts?: { username?: string; token?: string | null }): Promise<SyncSummary> {
  const started = Date.now();
  const username = (opts?.username ?? process.env.GITHUB_USERNAME ?? 'miskrdires1-ctrl').trim();
  const token = opts?.token ?? (process.env.GITHUB_TOKEN || null);
  const warnings: string[] = [];
  let repoCount = 0;
  let releaseCount = 0;
  let assetCount = 0;

  try {
    const user = await gh<GhUser>(`/users/${encodeURIComponent(username)}`, token);
    await prisma.githubProfile.upsert({
      where: { id: 1 },
      create: {
        id: 1,
        login: user.login,
        name: user.name,
        bio: user.bio,
        avatarUrl: user.avatar_url,
        htmlUrl: user.html_url,
        publicRepos: user.public_repos,
        followers: user.followers,
        following: user.following,
        githubCreatedAt: new Date(user.created_at),
        source: 'github',
      },
      update: {
        login: user.login,
        name: user.name,
        bio: user.bio,
        avatarUrl: user.avatar_url,
        htmlUrl: user.html_url,
        publicRepos: user.public_repos,
        followers: user.followers,
        following: user.following,
        githubCreatedAt: new Date(user.created_at),
        syncedAt: new Date(),
        source: 'github',
      },
    });

    const repos = await gh<GhRepo[]>(`/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`, token);
    const manifest = await loadManifest(username);
    const seen: number[] = [];

    for (const r of repos) {
      seen.push(r.id);
      const existing = await prisma.githubRepo.findUnique({ where: { githubId: r.id } });
      const changed = !existing || existing.pushedAt?.getTime() !== (r.pushed_at ? new Date(r.pushed_at).getTime() : null);

      let languages: Record<string, number> | undefined;
      if (changed || !existing?.languages) {
        try {
          languages = await gh<Record<string, number>>(`/repos/${r.full_name}/languages`, token);
        } catch (err) {
          warnings.push(`languages ${r.full_name}: ${err instanceof Error ? err.message : 'failed'}`);
        }
      }

      let readmeExcerpt: string | undefined;
      if (changed || !existing?.readmeExcerpt) {
        const text = await ghText(`/repos/${r.full_name}/readme`, token);
        if (text) readmeExcerpt = stripMarkdown(text, 300);
      }

      const base = {
        name: r.name,
        fullName: r.full_name,
        description: r.description,
        htmlUrl: r.html_url,
        homepage: r.homepage || null,
        language: r.language,
        topics: r.topics ?? [],
        stars: r.stargazers_count,
        forks: r.forks_count,
        openIssues: r.open_issues_count,
        sizeKb: r.size,
        defaultBranch: r.default_branch,
        archived: r.archived,
        isFork: r.fork,
        license: r.license?.spdx_id ?? null,
        githubCreatedAt: new Date(r.created_at),
        pushedAt: r.pushed_at ? new Date(r.pushed_at) : null,
        githubUpdatedAt: r.updated_at ? new Date(r.updated_at) : null,
        syncedAt: new Date(),
      };

      await prisma.githubRepo.upsert({
        where: { githubId: r.id },
        create: { githubId: r.id, ...base, languages: languages ?? {}, readmeExcerpt: readmeExcerpt ?? null },
        update: {
          ...base,
          ...(languages !== undefined ? { languages } : {}),
          ...(readmeExcerpt !== undefined ? { readmeExcerpt } : {}),
        },
      });
      repoCount += 1;

      // Releases / APK assets
      let releases: GhRelease[] = [];
      try {
        releases = await gh<GhRelease[]>(`/repos/${r.full_name}/releases?per_page=100`, token);
      } catch (err) {
        if (err instanceof GitHubError && err.status === 404) releases = [];
        else warnings.push(`releases ${r.full_name}: ${err instanceof Error ? err.message : 'failed'}`);
      }

      const project = await prisma.project.findUnique({ where: { githubRepo: r.full_name }, select: { id: true } });

      for (const rel of releases) {
        const apkAssets = (rel.assets ?? []).filter((a) => a.name.toLowerCase().endsWith('.apk'));
        if (apkAssets.length === 0) continue;

        const relData = {
          githubRepo: r.full_name,
          githubReleaseId: rel.id,
          tagName: rel.tag_name,
          name: rel.name || rel.tag_name,
          body: rel.body,
          htmlUrl: rel.html_url,
          prerelease: rel.prerelease,
          draft: rel.draft,
          publishedAt: rel.published_at ? new Date(rel.published_at) : null,
          syncedAt: new Date(),
          ...(project ? { projectId: project.id } : {}),
        };

        const saved = await prisma.apkRelease.upsert({
          where: { githubReleaseId: rel.id },
          create: { ...relData, source: 'github' },
          update: relData,
        });
        releaseCount += 1;

        for (const a of apkAssets) {
          const m = manifest.get(a.browser_download_url) ?? manifest.get(`name:${a.name}`);
          const versionCode = m?.versionCode !== undefined ? Number(m.versionCode) : undefined;
          const githubFields = {
            releaseId: saved.id,
            name: a.name,
            label: a.label,
            size: a.size,
            contentType: a.content_type,
            downloadUrl: a.browser_download_url,
            digest: a.digest,
            downloadCount: a.download_count,
            githubUpdatedAt: a.updated_at ? new Date(a.updated_at) : null,
          };
          const derived = {
            appName: m?.label ?? rel.name ?? r.name,
            packageName: m?.package ?? null,
            versionName: m?.versionName ?? parseVersion(rel.tag_name, rel.name) ?? null,
            versionCode: Number.isFinite(versionCode) ? versionCode : null,
            builtAt: parseBuilt(m?.built) ?? null,
            sha256: m?.sha256 ?? (a.digest ? a.digest.replace(/^sha256:/, '') : null),
            notes: m?.note ?? null,
          };
          // Curated metadata (manifest details or admin edits) is only filled in when missing,
          // so re-syncing never wipes what was entered in the dashboard.
          const existing = await prisma.apkAsset.findUnique({
            where: { githubAssetId: a.id },
            select: { appName: true, packageName: true, versionName: true, versionCode: true, builtAt: true, sha256: true, notes: true },
          });
          const curated = existing
            ? {
                appName: existing.appName || derived.appName,
                packageName: existing.packageName || derived.packageName,
                versionName: existing.versionName || derived.versionName,
                versionCode: existing.versionCode ?? derived.versionCode,
                builtAt: existing.builtAt ?? derived.builtAt,
                sha256: existing.sha256 || derived.sha256,
                notes: existing.notes || derived.notes,
              }
            : derived;
          await prisma.apkAsset.upsert({
            where: { githubAssetId: a.id },
            create: { githubAssetId: a.id, ...githubFields, ...derived },
            update: { ...githubFields, ...curated },
          });
          assetCount += 1;
        }
      }
    }

    if (seen.length > 0) {
      await prisma.githubRepo.updateMany({ where: { githubId: { notIn: seen }, fullName: { startsWith: `${username}/` } }, data: { hidden: true } });
    }

    return { ok: true, username, repos: repoCount, releases: releaseCount, assets: assetCount, warnings, durationMs: Date.now() - started };
  } catch (err) {
    return {
      ok: false,
      username,
      repos: repoCount,
      releases: releaseCount,
      assets: assetCount,
      warnings,
      error: err instanceof Error ? err.message : 'GitHub sync failed',
      durationMs: Date.now() - started,
    };
  }
}

// ---------------------------------------------------------------------------
// Publishing APK releases/assets from the admin dashboard
// ---------------------------------------------------------------------------

function publishHeaders(token: string, json = true): Record<string, string> {
  return {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio-admin',
    Authorization: `Bearer ${token}`,
    ...(json ? { 'Content-Type': 'application/json' } : {}),
  };
}

export type PublishResult =
  | { ok: true; releaseId: number; htmlUrl: string; assetId: number; assetUrl: string }
  | { ok: false; error: string };

/**
 * Creates (or reuses) a GitHub release and uploads an APK asset to it using GITHUB_TOKEN.
 * Requires a token with Contents: read and write on the target repository.
 * Note: Vercel serverless functions cap request bodies at ~4.5 MB; publish larger APKs from a
 * self-hosted instance or upload the file in the GitHub UI and press "Sync now".
 */
export async function publishApkRelease(input: {
  repo: string;
  tag: string;
  title: string;
  notes: string;
  prerelease: boolean;
  assetName: string;
  assetBytes: Buffer;
  contentType?: string;
}): Promise<PublishResult> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { ok: false, error: 'GITHUB_TOKEN is not configured on the server. Add a token with Contents: read and write for the target repository.' };

  const [owner, repo] = input.repo.split('/');
  if (!owner || !repo) return { ok: false, error: 'Repository must look like owner/name.' };

  const base = `${API}/repos/${owner}/${repo}/releases`;
  let release: { id: number; html_url: string; upload_url: string } | null = null;

  try {
    const existingRes = await fetch(`${base}/tags/${encodeURIComponent(input.tag)}`, {
      headers: publishHeaders(token),
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    });
    if (existingRes.ok) {
      release = (await existingRes.json()) as { id: number; html_url: string; upload_url: string };
    } else if (existingRes.status !== 404) {
      const body = await existingRes.text().catch(() => '');
      return { ok: false, error: `GitHub ${existingRes.status}: ${body.slice(0, 200)}` };
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Could not reach GitHub' };
  }

  if (!release) {
    try {
      const createRes = await fetch(base, {
        method: 'POST',
        headers: publishHeaders(token),
        body: JSON.stringify({
          tag_name: input.tag,
          name: input.title || input.tag,
          body: input.notes,
          prerelease: input.prerelease,
          draft: false,
        }),
        signal: AbortSignal.timeout(20_000),
      });
      if (!createRes.ok) {
        const body = await createRes.text().catch(() => '');
        return { ok: false, error: `GitHub ${createRes.status} creating release: ${body.slice(0, 240)}` };
      }
      release = (await createRes.json()) as { id: number; html_url: string; upload_url: string };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Could not create release' };
    }
  }

  const uploadBase = release.upload_url.replace(/\{\?.*\}$/, '');
  try {
    const uploadRes = await fetch(`${uploadBase}?name=${encodeURIComponent(input.assetName)}`, {
      method: 'POST',
      headers: {
        ...publishHeaders(token, false),
        'Content-Type': input.contentType || 'application/vnd.android.package-archive',
        'Content-Length': String(input.assetBytes.length),
      },
      body: new Uint8Array(input.assetBytes),
      signal: AbortSignal.timeout(300_000),
    });
    if (!uploadRes.ok) {
      const body = await uploadRes.text().catch(() => '');
      return { ok: false, error: `GitHub ${uploadRes.status} uploading asset: ${body.slice(0, 240)}` };
    }
    const asset = (await uploadRes.json()) as { id: number; browser_download_url: string };
    return { ok: true, releaseId: release.id, htmlUrl: release.html_url, assetId: asset.id, assetUrl: asset.browser_download_url };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Upload failed' };
  }
}
