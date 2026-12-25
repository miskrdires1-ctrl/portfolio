import Link from 'next/link';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import type { ApkRow } from '@/components/site/apk-library';
import {
  CredentialsAndroid,
  type ApkCard,
  type CertCategory,
  type CertTile,
} from '@/components/site/credentials-android';
import { FeaturedWorks, type FeaturedWork } from '@/components/site/featured-works';
import { Hero } from '@/components/site/hero';
import { Reveal } from '@/components/site/reveal';
import { TechExperience, type ExperienceRow, type TechItem } from '@/components/site/tech-experience';
import { buttonClass } from '@/components/ui/button';
import {
  getCertificates,
  getExperienceItems,
  getHomeStats,
  getPublicApkRows,
  getPublishedProjects,
  getSkillCategories,
} from '@/lib/queries';
import { getSettings } from '@/lib/settings';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

const TECH_STACK: TechItem[] = [
  { name: 'Next.js', src: '/tech/nextjs.svg', blurb: 'App Router, server components & dynamic routes' },
  { name: 'React', src: '/tech/react.svg', blurb: 'Component-driven interfaces with modern hooks' },
  { name: 'TypeScript', src: '/tech/ts.svg', blurb: 'End-to-end type safety across web and API' },
  { name: 'Node.js', src: '/tech/node.svg', blurb: 'Event-driven services and build tooling' },
  { name: 'NestJS', src: '/tech/nest.svg', blurb: 'Modular REST APIs with guards and validation' },
  { name: 'PostgreSQL', src: '/tech/postgres.svg', blurb: 'Relational schema design & row-level security' },
  { name: 'Tailwind CSS', src: '/tech/tailwind.svg', blurb: 'Utility-first design systems, responsive UI' },
  { name: 'Prisma', src: '/tech/prisma.svg', blurb: 'Typed ORM, migrations & schema modelling' },
  { name: 'Docker', src: '/tech/docker.svg', blurb: 'Compose-based local stacks & deployments' },
];

function isReachableLive(url: string | null | undefined): url is string {
  if (!url) return false;
  // Quick tunnels are short-lived; a stored trycloudflare URL is not a stable demo link.
  return !/\.trycloudflare\.com/i.test(url);
}

function shortTitle(title: string) {
  return title.split(' — ')[0];
}

const INDUSTRY: Record<string, string> = {
  'student-bridge': 'Education',
  'school-apks': 'Education',
  'schoollink-admin': 'Education',
  'silicon-labs-checklist': 'Education',
  'my-projects': 'Education',
  aurevia: 'Hospitality',
  'aurevia-prototypes': 'Hospitality',
  nexora: 'Enterprise SaaS',
  docintel: 'Document AI',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatMonth(value: string) {
  const [year, month] = value.split('-').map(Number);
  return month >= 1 && month <= 12 ? `${MONTHS[month - 1]} ${year}` : value;
}

function formatPeriod(start: string, end: string | null) {
  return `${formatMonth(start)} — ${end ? formatMonth(end) : 'Present'}`;
}

function certCategory(cert: { title: string; issuer: string }): CertCategory {
  const title = cert.title.toLowerCase();
  const issuer = cert.issuer.toLowerCase();
  if (title.includes('google cloud') || issuer.includes('google cloud')) return 'cloud';
  if (title.includes('android') || title.includes('app development')) return 'mobile';
  if (title.includes('artificial intelligence') || title.includes('data analysis')) return 'ai';
  if (title.includes('achievement')) return 'awards';
  return 'development';
}

function shortIssuer(issuer: string) {
  const parts = issuer.split('·').map((p) => p.trim()).filter(Boolean);
  return parts[parts.length - 1] || issuer;
}

function apkFamily(appName: string | null | undefined) {
  const base = (appName || '').toLowerCase().split(' — ')[0].trim();
  if (base.includes('soa')) return 'soa';
  if (base.startsWith('yms')) return 'yms';
  if (base.startsWith('warka')) return 'warka';
  return base.split(' ')[0] || base;
}

function formatSize(bytes: number | null | undefined) {
  if (!bytes) return null;
  const mb = bytes / 1048576;
  return `${mb >= 100 ? Math.round(mb) : mb.toFixed(1)} MB`;
}

function toApkCard(a: ApkRow): ApkCard {
  const appName = a.appName || a.name.replace(/\.apk$/i, '');
  return {
    id: a.id,
    appName,
    shortName: appName.split(' — ')[0].trim() || appName,
    version: a.versionName ? a.versionName.replace(/^v/i, '') : null,
    sizeLabel: formatSize(a.size),
    downloadUrl: a.downloadUrl,
  };
}

export default async function HomePage() {
  const [projects, apkRows, categories, settings, experience, certificates, stats] = await Promise.all([
    getPublishedProjects(),
    getPublicApkRows(),
    getSkillCategories(),
    getSettings(),
    getExperienceItems(),
    getCertificates(),
    getHomeStats(),
  ]);

  const works: FeaturedWork[] = projects
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((p) => ({
      slug: p.slug,
      title: shortTitle(p.title),
      category: p.category,
      description: p.tagline,
      tech: p.techStack.slice(0, 4),
      industry: INDUSTRY[p.slug] ?? null,
      liveUrl: isReachableLive(p.liveUrl) ? p.liveUrl : null,
      repoUrl: p.repoUrl || (p.githubRepo ? `https://github.com/${p.githubRepo}` : null),
      shot: p.screenshotUrl ?? null,
    }));
  const githubUrl = `https://github.com/${settings.github_username || 'miskrdires1-ctrl'}?tab=repositories`;

  const experienceRows: ExperienceRow[] = experience.slice(0, 3).map((e) => ({
    id: e.id,
    role: e.role,
    organization: e.organization,
    location: e.location,
    period: formatPeriod(e.startDate, e.endDate),
    current: !e.endDate,
    summary: e.summary,
  }));

  const certTiles: CertTile[] = certificates.map((c) => ({
    id: c.id,
    title: c.title,
    issuer: c.issuer,
    issuerShort: shortIssuer(c.issuer),
    year: c.issuedAt ? c.issuedAt.getUTCFullYear() : null,
    credentialUrl: c.credentialUrl ?? null,
    imageUrl: c.media?.id ? `/api/media/${c.media.id}` : null,
    category: certCategory(c),
  }));

  const sortedApks = [...apkRows].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return new Date(b.builtAt ?? b.publishedAt ?? 0).getTime() - new Date(a.builtAt ?? a.publishedAt ?? 0).getTime();
  });
  const topApks = sortedApks.slice(0, 2);
  const seenFamilies = new Set(topApks.map((a) => apkFamily(a.appName ?? a.name)));
  const moreApks: ApkRow[] = [];
  for (const a of sortedApks.slice(2)) {
    if (!a.builtAt) continue;
    const family = apkFamily(a.appName ?? a.name);
    if (seenFamilies.has(family)) continue;
    seenFamilies.add(family);
    moreApks.push(a);
    if (moreApks.length === 2) break;
  }
  const apkCards: ApkCard[] = [...topApks, ...moreApks].map(toApkCard);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: settings.display_name,
      jobTitle: settings.role_title,
      url: siteUrl,
      email: settings.contact_email || undefined,
      telephone: settings.phone || undefined,
      address: settings.location || undefined,
      sameAs: [
        settings.github_username ? `https://github.com/${settings.github_username}` : '',
        settings.linkedin_url,
        settings.telegram_url,
        settings.twitter_url,
        settings.youtube_url,
      ].filter(Boolean),
      knowsAbout: categories.flatMap((c) => c.skills.map((s) => s.name)).slice(0, 24),
      description: settings.site_tagline,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: `${settings.display_name} — ${settings.role_title}`,
      url: siteUrl,
      description: settings.site_tagline,
      inLanguage: 'en',
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ----------------------------------------------------------------- Hero */}
      <Hero displayName={settings.display_name} roleTitle={settings.role_title} tagline={settings.site_tagline} />

      {/* ------------------------------------------------------- Featured works */}
      <FeaturedWorks works={works} githubUrl={githubUrl} repoCount={stats.repos} />

      {/* ----------------------------------------- Tech stack + experience timeline */}
      <TechExperience tech={TECH_STACK} experience={experienceRows} />

      {/* -------------------------------------------- Certificates + Android APKs */}
      <CredentialsAndroid certificates={certTiles} apks={apkCards} totalApks={apkRows.length} />

      {/* ---------------------------------------------------------- Contact band */}
      <section className="mx-auto max-w-[1240px] px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-14">
        <Reveal>
          <div className="relative grid items-center gap-8 overflow-hidden rounded-[22px] border border-white/[0.08] bg-[linear-gradient(180deg,rgba(15,28,24,0.82)_0%,rgba(7,14,12,0.94)_100%)] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-8 lg:grid-cols-[1fr_auto_auto] lg:gap-10">
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(61,220,151,0.16),transparent_70%)] blur-2xl" aria-hidden="true" />
            <div className="relative">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#9fb3ab]">Let&apos;s Work Together</p>
              <h2 className="hero-serif mt-3 text-[30px] font-semibold leading-[1.1] tracking-[-0.012em] text-site-ink sm:text-[38px]">
                Have a project in mind? <span className="fw-title-accent">Let&apos;s build together.</span>
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#93a59e]">
                I&apos;m always open to collaborating on high-impact initiatives, enterprise applications, and innovative
                digital solutions.
              </p>
            </div>
            <Link href="/contact" className={buttonClass('accent', 'lg', 'relative shrink-0')}>
              Contact Me <ArrowRight className="size-4" />
            </Link>
            <ul className="relative space-y-3 border-t border-white/[0.08] pt-6 text-sm text-[#b9cbc4] lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              {settings.contact_email ? (
                <li>
                  <a href={`mailto:${settings.contact_email}`} className="inline-flex items-center gap-3 transition-colors hover:text-site-ink">
                    <Mail className="size-4 text-site-accent" /> {settings.contact_email}
                  </a>
                </li>
              ) : null}
              {settings.phone ? (
                <li>
                  <a href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-3 transition-colors hover:text-site-ink">
                    <Phone className="size-4 text-site-accent" /> {settings.phone}
                  </a>
                </li>
              ) : null}
              {settings.location ? (
                <li className="inline-flex items-center gap-3">
                  <MapPin className="size-4 text-site-accent" /> {settings.location}
                </li>
              ) : null}
            </ul>
          </div>
        </Reveal>
      </section>
    </>
  );
}
