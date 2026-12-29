import type { Metadata } from 'next';
import { Hero } from '@/components/site/hero';
import type { JourneyItem } from '@/components/site/home-sections';
import {
  HomeAbout,
  HomeApps,
  HomeCertificates,
  HomeContact,
  HomeExperience,
  HomeProjects,
  type HomeCert,
  type HomeFeatured,
  type HomeMiniProject,
} from '@/components/site/home-showcase';
import { buildAppCatalog, type AppEntry } from '@/lib/apps';
import {
  getCertificates,
  getExperienceItems,
  getPublicApkRows,
  getPublishedProjects,
  getSkillCategories,
} from '@/lib/queries';
import { cvHref, getSettings } from '@/lib/settings';
import { buildTerminalData } from '@/lib/terminal';
import { absoluteUrl, ogImage } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Miskr Dires — Full-Stack Software Developer' },
  description:
    'Full-Stack Software Developer building web platforms, Android applications and integrated digital systems — with real case studies, live deployments, source code and verified credentials.',
  alternates: { canonical: '/' },
  openGraph: { images: [ogImage], url: absoluteUrl('/') },
};

const KNOWS_ABOUT = [
  'React',
  'Next.js',
  'TypeScript',
  'Node.js',
  'NestJS',
  'REST APIs',
  'Kotlin',
  'Android',
  'Jetpack Compose',
  'PostgreSQL',
  'MySQL',
  'Prisma',
  'Cloudflare',
  'Docker',
  'Vercel',
];

const FEATURED_APP_SLUGS = ['schoollink', 'yms-academy'];

export default async function HomePage() {
  const settings = await getSettings();
  const [projects, experienceRows, certificates, apkRows, skillCategories] = await Promise.all([
    getPublishedProjects(),
    getExperienceItems(),
    getCertificates(),
    getPublicApkRows(),
    getSkillCategories(),
  ]);

  /* ---------- Featured case study + compact works grid ---------- */
  const featured =
    projects.find((p) => p.featured && p.screenshotUrl) ?? projects.find((p) => p.screenshotUrl) ?? projects[0] ?? null;

  const featuredCard: HomeFeatured | null = featured
    ? {
        slug: featured.slug,
        title: featured.title,
        tagline: featured.tagline,
        category: featured.category,
        year: featured.year,
        status: featured.status,
        role: featured.role,
        liveUrl: featured.liveUrl && !/trycloudflare\.com/i.test(featured.liveUrl) ? featured.liveUrl : null,
        repoUrl: featured.repoUrl ?? (featured.githubRepo ? `https://github.com/${featured.githubRepo}` : null),
        techStack: featured.techStack,
        features: featured.features,
        shots: (featured.shots ?? []).slice(0, 2).map((s) => ({ id: s.id, url: s.url, caption: s.caption ?? null })),
      }
    : null;

  const rest = projects.filter((p) => p.slug !== featured?.slug);
  const headOf = (title: string) => title.split(' — ')[0].trim();
  const headCounts = new Map<string, number>();
  for (const p of projects) headCounts.set(headOf(p.title), (headCounts.get(headOf(p.title)) ?? 0) + 1);
  const more: HomeMiniProject[] = rest.slice(0, 6).map((p) => {
    const head = headOf(p.title);
    const after = p.title.split(' — ').slice(1).join(' — ').trim();
    const sharedHead = (headCounts.get(head) ?? 0) > 1;
    return {
      slug: p.slug,
      label: head,
      sub: sharedHead && after ? after : null,
      fullTitle: p.title,
      category: p.category,
      year: p.year,
      status: p.status,
      screenshotUrl: p.screenshotUrl ?? null,
      techStack: p.techStack,
    };
  });

  /* ---------- Certificates ---------- */
  const certCards: HomeCert[] = certificates.slice(0, 6).map((c) => ({
    id: c.id,
    title: c.title,
    issuer: c.issuer,
    issuedAt: c.issuedAt ? c.issuedAt.toISOString() : null,
    credentialUrl: c.credentialUrl,
    imageUrl: c.media ? `/api/media/${c.media.id}` : null,
  }));
  const verifiedCount = certificates.filter((c) => Boolean(c.credentialUrl)).length;

  /* ---------- Android apps ---------- */
  const appCatalog = buildAppCatalog(apkRows);
  const featuredApps: AppEntry[] = [];
  for (const slug of FEATURED_APP_SLUGS) {
    const app = appCatalog.find((a) => a.slug === slug);
    if (app) featuredApps.push(app);
  }
  for (const app of appCatalog) {
    if (featuredApps.length >= 2) break;
    if (!featuredApps.some((f) => f.slug === app.slug)) featuredApps.push(app);
  }
  const otherApps = appCatalog.filter((a) => !featuredApps.some((f) => f.slug === a.slug));

  /* ---------- Experience ---------- */
  const journey: JourneyItem[] = experienceRows.map((e) => ({
    id: e.id,
    kind: e.kind,
    role: e.role,
    organization: e.organization,
    startDate: e.startDate,
    endDate: e.endDate,
    summary: e.summary,
    highlights: e.highlights,
    url: e.url,
  }));
  const independent = journey.filter((j) => j.kind !== 'employment');
  const employment = journey.filter((j) => j.kind === 'employment');

  /* ---------- Hero terminal + JSON-LD ---------- */
  const terminal = buildTerminalData({
    settings,
    projects: projects.map((p) => ({
      slug: p.slug,
      title: p.title,
      tagline: p.tagline,
      summary: p.summary,
      status: p.status,
      year: p.year,
      category: p.category,
      role: p.role,
      techStack: p.techStack,
      features: p.features,
      githubRepo: p.githubRepo,
      repoUrl: p.repoUrl,
      liveUrl: p.liveUrl,
      liveLabel: p.liveLabel,
      liveNote: p.liveNote,
      featured: p.featured,
    })),
    experience: experienceRows.map((e) => ({
      kind: e.kind,
      role: e.role,
      organization: e.organization,
      startDate: e.startDate,
      endDate: e.endDate,
      summary: e.summary,
      highlights: e.highlights,
      url: e.url,
    })),
    skills: skillCategories.map((c) => ({ name: c.name, items: c.skills.map((s) => s.name) })),
    certificates: {
      total: certificates.length,
      verified: verifiedCount,
      items: certificates
        .filter((c) => Boolean(c.credentialUrl))
        .slice(0, 6)
        .map((c) => ({
          title: c.title,
          issuer: c.issuer,
          year: c.issuedAt ? c.issuedAt.toISOString().slice(0, 4) : null,
        })),
    },
    apps: appCatalog,
    apkCount: apkRows.length,
    cvHref: cvHref(settings),
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${absoluteUrl('/')}#person`,
        name: settings.display_name,
        jobTitle: settings.role_title,
        email: `mailto:${settings.contact_email}`,
        telephone: settings.phone || undefined,
        url: absoluteUrl('/'),
        address: settings.location ? { '@type': 'PostalAddress', addressLocality: settings.location } : undefined,
        sameAs: [
          settings.github_username ? `https://github.com/${settings.github_username}` : null,
          settings.linkedin_url || null,
          settings.telegram_url || null,
          settings.twitter_url || null,
          settings.youtube_url || null,
        ].filter(Boolean),
        knowsAbout: KNOWS_ABOUT,
      },
      {
        '@type': 'WebSite',
        '@id': `${absoluteUrl('/')}#website`,
        url: absoluteUrl('/'),
        name: settings.site_title,
        description: settings.site_tagline,
        publisher: { '@id': `${absoluteUrl('/')}#person` },
      },
    ],
  };

  const city = settings.location?.split(',')[0]?.trim() || 'Addis Ababa';

  return (
    <div className="pf-ivory">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero roleTitle={settings.role_title} location={settings.location} terminal={terminal} />
      <HomeProjects featured={featuredCard} more={more} otherCount={rest.length} totalProjects={projects.length} />
      <HomeCertificates items={certCards} total={certificates.length} verified={verifiedCount} />
      <HomeApps apps={featuredApps} others={otherApps} totalApps={appCatalog.length} totalBuilds={apkRows.length} />
      <HomeExperience independent={independent} employment={employment} />
      <HomeAbout city={city} />
      <HomeContact
        email={settings.contact_email || null}
        phone={settings.phone || null}
        location={settings.location || null}
        availability={settings.availability || null}
        githubUrl={settings.github_username ? `https://github.com/${settings.github_username}` : null}
        linkedinUrl={settings.linkedin_url || null}
        telegramUrl={settings.telegram_url || null}
        twitterUrl={settings.twitter_url || null}
        youtubeUrl={settings.youtube_url || null}
      />
    </div>
  );
}
