import type { MetadataRoute } from 'next';
import { buildAppCatalog } from '@/lib/apps';
import { prisma } from '@/lib/prisma';
import { getPublicApkRows } from '@/lib/queries';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' },
    { path: '/projects', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/android', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/skills', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/experience', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/certificates', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.6, changeFrequency: 'yearly' },
    { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
  ].map((r) => ({
    url: `${siteUrl}${r.path}`,
    lastModified: new Date(),
    changeFrequency: r.changeFrequency as 'weekly' | 'monthly' | 'yearly',
    priority: r.priority,
  }));

  try {
    const [projects, apks] = await Promise.all([
      prisma.project.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
        orderBy: { sortOrder: 'asc' },
      }),
      getPublicApkRows(),
    ]);
    const apps = buildAppCatalog(apks);
    return [
      ...staticRoutes,
      ...projects.map((p) => ({
        url: `${siteUrl}/projects/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
      ...apps.map((a) => ({
        url: `${siteUrl}/android/${a.slug}`,
        lastModified: a.latestDate ?? new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
