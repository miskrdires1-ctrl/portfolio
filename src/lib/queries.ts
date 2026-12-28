import 'server-only';
import { prisma } from './prisma';
import type { ApkRow } from '@/components/site/apk-library';
import type { RepoRow } from '@/components/site/repo-explorer';
import type { ProjectCardData } from '@/components/site/project-card';

function iso(d: Date | null | undefined): string | null {
  return d ? d.toISOString() : null;
}

export async function getPublishedProjects() {
  const rows = await prisma.project.findMany({
    where: { published: true },
    orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }, { title: 'asc' }],
    include: {
      screenshots: { orderBy: { sortOrder: 'asc' }, take: 6, include: { media: { select: { id: true, mimeType: true } } } },
      _count: { select: { apkReleases: { where: { hidden: false } } } },
    },
  });
  const repos = await prisma.githubRepo.findMany({ select: { fullName: true, language: true, pushedAt: true } });
  const repoMap = new Map(repos.map((r) => [r.fullName, r]));

  return rows.map((p) => {
    const repo = p.githubRepo ? repoMap.get(p.githubRepo) : undefined;
    const shots = p.screenshots
      .map((s) => ({
        id: s.id,
        url: s.media ? `/api/media/${s.media.id}` : (s.externalUrl ?? ''),
        caption: s.caption,
      }))
      .filter((s) => s.url);
    const firstShot = shots[0];
    const card: ProjectCardData & {
      description: string;
      role: string | null;
      architecture: string[];
      features: string[];
      repoUrl: string | null;
      liveNote: string | null;
      screenshotCaption: string | null;
      sortOrder: number;
      updatedAt: string;
    } = {
      slug: p.slug,
      title: p.title,
      tagline: p.tagline,
      summary: p.summary,
      category: p.category,
      status: p.status,
      year: p.year,
      featured: p.featured,
      sortOrder: p.sortOrder,
      githubRepo: p.githubRepo,
      liveUrl: p.liveUrl,
      liveLabel: p.liveLabel,
      liveNote: p.liveNote,
      techStack: p.techStack,
      language: repo?.language ?? null,
      pushedAt: repo?.pushedAt ?? null,
      screenshotUrl: firstShot?.url ?? null,
      screenshotCaption: firstShot?.caption ?? null,
      shots,
      apkCount: p._count.apkReleases,
      description: p.description,
      role: p.role,
      architecture: p.architecture,
      features: p.features,
      repoUrl: p.repoUrl,
      updatedAt: p.updatedAt.toISOString(),
    };
    return card;
  });
}

export async function getProjectBySlug(slug: string) {
  const p = await prisma.project.findFirst({
    where: { slug, published: true },
    include: {
      screenshots: { orderBy: { sortOrder: 'asc' }, include: { media: { select: { id: true } } } },
      apkReleases: {
        where: { hidden: false },
        orderBy: [{ featured: 'desc' }, { publishedAt: 'desc' }],
        include: { assets: { where: { hidden: false }, orderBy: [{ pinned: 'desc' }, { name: 'asc' }] } },
      },
    },
  });
  if (!p) return null;
  const repo = p.githubRepo ? await prisma.githubRepo.findUnique({ where: { fullName: p.githubRepo } }) : null;
  const languageEntries = repo?.languages && typeof repo.languages === 'object' && !Array.isArray(repo.languages)
    ? Object.entries(repo.languages as Record<string, number>).sort((a, b) => b[1] - a[1])
    : [];
  return { project: p, repo, languageEntries };
}

export async function getPublicApkRows(): Promise<ApkRow[]> {
  const assets = await prisma.apkAsset.findMany({
    where: { hidden: false, release: { hidden: false } },
    include: { release: { include: { project: { select: { slug: true, title: true } } } } },
    orderBy: [{ createdAt: 'asc' }],
  });
  return assets.map((a) => ({
    id: a.id,
    releaseId: a.releaseId,
    releaseName: a.release.name,
    tagName: a.release.tagName,
    releaseUrl: a.release.htmlUrl,
    releaseNotes: a.release.body,
    publishedAt: iso(a.release.publishedAt),
    prerelease: a.release.prerelease,
    repoFullName: a.release.githubRepo,
    featured: a.release.featured,
    projectSlug: a.release.project?.slug ?? null,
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
  }));
}

export async function getApkStats() {
  const [files, releases, packages, downloads] = await Promise.all([
    prisma.apkAsset.aggregate({ where: { hidden: false, release: { hidden: false } }, _count: { _all: true }, _sum: { size: true, downloadCount: true } }),
    prisma.apkRelease.count({ where: { hidden: false } }),
    prisma.apkAsset.findMany({ where: { hidden: false, release: { hidden: false }, packageName: { not: null } }, select: { packageName: true }, distinct: ['packageName'] }),
    prisma.apkRelease.findMany({ where: { hidden: false }, select: { publishedAt: true }, orderBy: { publishedAt: 'desc' }, take: 1 }),
  ]);
  return {
    files: files._count._all,
    totalBytes: files._sum.size ?? 0,
    downloads: files._sum.downloadCount ?? 0,
    releases,
    packages: packages.length,
    latestReleaseDate: downloads[0]?.publishedAt ?? null,
  };
}

export async function getRepoRows(): Promise<RepoRow[]> {
  const [repos, projects] = await Promise.all([
    prisma.githubRepo.findMany({ where: { hidden: false }, orderBy: [{ pinned: 'desc' }, { pushedAt: 'desc' }] }),
    prisma.project.findMany({ where: { published: true, githubRepo: { not: null } }, select: { slug: true, githubRepo: true } }),
  ]);
  const slugByRepo = new Map(projects.map((p) => [p.githubRepo as string, p.slug]));
  const profileLogin = (await prisma.githubProfile.findUnique({ where: { id: 1 } }))?.login ?? 'miskrdires1-ctrl';
  return repos.map((r) => ({
    fullName: r.fullName,
    name: r.name,
    description: r.description,
    htmlUrl: r.htmlUrl,
    homepage: r.homepage,
    language: r.language,
    topics: r.topics,
    stars: r.stars,
    forks: r.forks,
    pushedAt: iso(r.pushedAt),
    readmeExcerpt: r.readmeExcerpt,
    projectSlug: slugByRepo.get(r.fullName) ?? null,
    isProfile: r.name === profileLogin,
  }));
}

export async function getProfile() {
  return prisma.githubProfile.findUnique({ where: { id: 1 } });
}

export async function getSkillCategories() {
  return prisma.skillCategory.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { skills: { orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] } },
  });
}

export async function getExperienceItems(includeUnpublished = false) {
  return prisma.experienceItem.findMany({
    where: includeUnpublished ? undefined : { published: true },
    orderBy: [{ sortOrder: 'asc' }, { startDate: 'desc' }],
  });
}

export async function getCertificates(includeUnpublished = false) {
  return prisma.certificate.findMany({
    where: includeUnpublished ? undefined : { published: true },
    orderBy: [{ sortOrder: 'asc' }, { issuedAt: 'desc' }],
    include: { media: { select: { id: true } } },
  });
}

export async function getGithubLanguageSummary() {
  const repos = await prisma.githubRepo.findMany({ where: { hidden: false }, select: { languages: true, language: true } });
  const totals = new Map<string, number>();
  for (const r of repos) {
    const langs = r.languages && typeof r.languages === 'object' && !Array.isArray(r.languages) ? (r.languages as Record<string, number>) : null;
    if (langs && Object.keys(langs).length > 0) {
      for (const [k, v] of Object.entries(langs)) totals.set(k, (totals.get(k) ?? 0) + Number(v || 0));
    } else if (r.language) {
      totals.set(r.language, (totals.get(r.language) ?? 0) + 1000);
    }
  }
  const sum = Array.from(totals.values()).reduce((a, b) => a + b, 0) || 1;
  return Array.from(totals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({ name, bytes, percent: Math.round((bytes / sum) * 1000) / 10 }));
}

export async function getHomeStats() {
  const [projects, apks, repos, liveProjects, sites] = await Promise.all([
    prisma.project.count({ where: { published: true } }),
    prisma.apkAsset.count({ where: { hidden: false, release: { hidden: false } } }),
    prisma.githubRepo.count({ where: { hidden: false } }),
    prisma.project.count({ where: { published: true, liveUrl: { not: null } } }),
    prisma.project.findMany({ where: { published: true, liveUrl: { not: null } }, select: { title: true, liveUrl: true, liveNote: true, slug: true }, orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }] }),
  ]);
  return { projects, apks, repos, liveProjects, liveSites: sites };
}
