import type { Metadata } from 'next';
import { Hero } from '@/components/site/hero';
import {
  AppsPreview,
  ContactBand,
  CredentialsPreview,
  JourneySplit,
  SelectedWork,
  StackLedger,
  type CertPreview,
  type JourneyItem,
  type StackGroup,
  type WorkItem,
  type WorkIndexRow,
} from '@/components/site/home-sections';
import { buildAppCatalog } from '@/lib/apps';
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

const STACK_GROUPS: { name: string; items: { label: string; match: RegExp }[] }[] = [
  {
    name: 'Frontend',
    items: [
      { label: 'React', match: /\breact\b/i },
      { label: 'Next.js', match: /next\.?js/i },
      { label: 'TypeScript', match: /typescript/i },
    ],
  },
  {
    name: 'Backend',
    items: [
      { label: 'Node.js', match: /node\.?js|nestjs/i },
      { label: 'NestJS', match: /nestjs/i },
      { label: 'REST APIs', match: /rest api/i },
    ],
  },
  {
    name: 'Mobile',
    items: [
      { label: 'Kotlin', match: /kotlin/i },
      { label: 'Android', match: /android/i },
      { label: 'Jetpack Compose', match: /jetpack compose/i },
    ],
  },
  {
    name: 'Database',
    items: [
      { label: 'PostgreSQL', match: /postgres/i },
      { label: 'MySQL', match: /\bmysql\b/i },
      { label: 'Prisma', match: /prisma/i },
    ],
  },
  {
    name: 'Infrastructure',
    items: [
      { label: 'Cloudflare', match: /cloudflare/i },
      { label: 'Docker', match: /docker/i },
      { label: 'Vercel', match: /vercel/i },
    ],
  },
];

export default async function HomePage() {
  const settings = await getSettings();
  const [projects, experienceRows, certificates, apkRows, skillCategories] = await Promise.all([
    getPublishedProjects(),
    getExperienceItems(),
    getCertificates(),
    getPublicApkRows(),
    getSkillCategories(),
  ]);

  const withShots = projects.filter((p) => p.screenshotUrl);
  const selected = withShots.slice(0, 3);
  const selectedSlugs = new Set(selected.map((p) => p.slug));

  const works: WorkItem[] = selected.map((p) => ({
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    summary: p.summary,
    category: p.category,
    year: p.year,
    status: p.status,
    role: p.role,
    techStack: p.techStack,
    screenshotUrl: p.screenshotUrl ?? null,
    screenshotCaption: p.screenshotCaption ?? null,
    repoUrl: p.repoUrl ?? (p.githubRepo ? `https://github.com/${p.githubRepo}` : null),
    liveUrl: p.liveUrl && !/trycloudflare\.com/i.test(p.liveUrl) ? p.liveUrl : null,
    liveLabel: p.liveLabel ?? null,
    apkCount: p.apkCount ?? 0,
  }));

  // Screenshot captions live on the project rows; pull the first one for the selected cards.
  const more: WorkIndexRow[] = projects
    .filter((p) => !selectedSlugs.has(p.slug))
    .map((p) => ({ slug: p.slug, title: p.title, category: p.category, year: p.year, techStack: p.techStack, status: p.status }));

  const stackEvidence = (regex: RegExp) => {
    const seen = new Set<string>();
    const out: { slug: string; title: string }[] = [];
    for (const p of projects) {
      const label = p.title.split(' — ')[0];
      if (seen.has(label)) continue;
      const hit = regex.test(
        [
          p.title,
          p.tagline,
          p.summary,
          p.description,
          p.liveNote ?? '',
          p.liveUrl ?? '',
          p.repoUrl ?? '',
          p.githubRepo ?? '',
          ...p.techStack,
          ...p.architecture,
          ...p.features,
        ].join(' '),
      );
      if (!hit) continue;
      seen.add(label);
      out.push({ slug: p.slug, title: p.title });
      if (out.length === 3) break;
    }
    return out;
  };

  const stackGroups: StackGroup[] = STACK_GROUPS.map((g) => {
    const combined = new RegExp(g.items.map((i) => `(?:${i.match.source})`).join('|'), 'i');
    return { name: g.name, items: g.items.map((i) => i.label), evidence: stackEvidence(combined) };
  });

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

  const certs: CertPreview[] = certificates.map((c) => ({
    id: c.id,
    title: c.title,
    issuer: c.issuer,
    issuedAt: c.issuedAt ? c.issuedAt.toISOString() : null,
    credentialId: c.credentialId,
    credentialUrl: c.credentialUrl,
    imageUrl: c.media ? `/api/media/${c.media.id}` : null,
  }));
  const verifiedCerts = certs.filter((c) => Boolean(c.credentialUrl));

  const appCatalog = buildAppCatalog(apkRows);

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
      verified: verifiedCerts.length,
      items: verifiedCerts.slice(0, 6).map((c) => ({
        title: c.title,
        issuer: c.issuer,
        year: c.issuedAt ? c.issuedAt.slice(0, 4) : null,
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
        knowsAbout: STACK_GROUPS.flatMap((g) => g.items.map((i) => i.label)),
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero roleTitle={settings.role_title} location={settings.location} terminal={terminal} />
      <SelectedWork works={works} more={more} />
      <StackLedger groups={stackGroups} />
      <JourneySplit independent={independent} employment={employment} compact />
      <CredentialsPreview verified={verifiedCerts} otherCount={certs.length - verifiedCerts.length} total={certs.length} />
      <AppsPreview apps={appCatalog.slice(0, 4)} totalApps={appCatalog.length} totalBuilds={apkRows.length} />
      <ContactBand email={settings.contact_email} phone={settings.phone} location={settings.location} />
    </>
  );
}
