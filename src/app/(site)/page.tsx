import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Download,
  Layers,
  Mail,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { ProjectShowcaseCard } from '@/components/site/project-card';
import { GithubIcon } from '@/components/site/github-icon';
import { SectionHeading, StatTile } from '@/components/site/section';
import { Reveal, Stagger, StaggerItem } from '@/components/site/reveal';
import { CopyEmailButton } from '@/components/site/copy-email-button';
import { buttonClass } from '@/components/ui/button';
import {
  getCertificates,
  getExperienceItems,
  getHomeStats,
  getProfile,
  getPublicApkRows,
  getPublishedProjects,
  getRepoRows,
  getSkillCategories,
} from '@/lib/queries';
import { getSettings } from '@/lib/settings';
import { siteUrl } from '@/lib/site';
import { formatBytes, formatMonth, relativeTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function LinkedInGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function TelegramGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M11.94 0A12 12 0 1 0 24 12 12 12 0 0 0 11.94 0zm5.89 8.16-1.97 9.3c-.15.66-.54.82-1.09.51l-3-2.21-1.45 1.4a.76.76 0 0 1-.6.29l.21-3.05 5.56-5.02c.24-.21-.05-.33-.37-.12l-6.87 4.33-2.96-.93c-.64-.2-.66-.64.14-.95l11.56-4.46c.53-.19 1 .13.84.91z" />
    </svg>
  );
}

function YouTubeGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
    </svg>
  );
}

export default async function HomePage() {
  const [projects, stats, apkRows, repos, categories, profile, settings, experience, certificates] = await Promise.all([
    getPublishedProjects(),
    getHomeStats(),
    getPublicApkRows(),
    getRepoRows(),
    getSkillCategories(),
    getProfile(),
    getSettings(),
    getExperienceItems(),
    getCertificates(),
  ]);

  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const showcase = featured.length > 0 ? featured : projects.slice(0, 4);
  const pinnedApks = [...apkRows]
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return new Date(b.builtAt ?? b.publishedAt ?? 0).getTime() - new Date(a.builtAt ?? a.publishedAt ?? 0).getTime();
    })
    .slice(0, 3);
  const skillChips = categories.flatMap((c) => c.skills.map((s) => s.name)).slice(0, 12);
  const timeline = experience.slice(0, 3);
  const repoCount = repos.filter((r) => !r.isProfile).length || stats.repos;
  const heroSocials = [
    settings.github_username ? { href: `https://github.com/${settings.github_username}`, label: 'GitHub', icon: <GithubIcon className="size-[18px]" /> } : null,
    settings.contact_email ? { href: `mailto:${settings.contact_email}`, label: 'Email', icon: <Mail className="size-[18px]" /> } : null,
    settings.linkedin_url ? { href: settings.linkedin_url, label: 'LinkedIn', icon: <LinkedInGlyph className="size-[18px]" /> } : null,
    settings.telegram_url ? { href: settings.telegram_url, label: 'Telegram', icon: <TelegramGlyph className="size-[18px]" /> } : null,
    settings.youtube_url ? { href: settings.youtube_url, label: 'YouTube', icon: <YouTubeGlyph className="size-[18px]" /> } : null,
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[];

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
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/projects?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ----------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden">
        <div className="site-grid absolute inset-0 opacity-35" aria-hidden="true" />
        <div className="site-glow absolute -top-32 right-[-10%] h-[560px] w-[680px] opacity-70" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1240px] px-4 pb-14 pt-12 sm:px-6 sm:pt-16 lg:pb-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-site-line bg-site-panel/80 px-3.5 py-1.5 text-[12px] font-medium text-site-ink2 backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-site-accent opacity-70" />
                  <span className="relative inline-flex size-2 rounded-full bg-site-accent" />
                </span>
                {settings.availability || 'Open to new work'}
              </p>

              <h1 className="site-heading mt-6 text-[40px] leading-[1.08] text-site-ink sm:text-[56px] xl:text-[64px]">
                Hi, I&apos;m <span className="text-site-accent">{settings.display_name}</span>
                <span className="mt-1 block text-[34px] leading-[1.12] sm:text-[46px] xl:text-[52px]">
                  {settings.role_title}
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-[16.5px] leading-relaxed text-site-ink2">{settings.site_tagline}</p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/contact" className={buttonClass('accent', 'lg')}>
                  Start a project <ArrowRight className="size-4" />
                </Link>
                <Link href="/projects" className={buttonClass('accentOutline', 'lg')}>
                  Explore my work
                </Link>
              </div>

              {settings.contact_email ? (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <CopyEmailButton email={settings.contact_email} label="Copy email" className="h-9 px-3.5 text-[13px]" />
                  <span className="text-xs text-site-muted">
                    One click copies <span className="font-medium text-site-ink2">{settings.contact_email}</span>
                  </span>
                </div>
              ) : null}

              <div className="mt-9 flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2.5">
                  {heroSocials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                      aria-label={s.label}
                      title={s.label}
                      className="grid size-10 place-items-center rounded-full border border-site-line bg-site-panel text-site-ink2 transition-all hover:-translate-y-0.5 hover:border-site-accent hover:text-site-accent"
                    >
                      {s.icon}
                    </a>
                  ))}
                </div>
                <div className="hidden h-8 w-px bg-site-line sm:block" aria-hidden="true" />
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.26em] text-site-muted">
                  Code <span className="text-site-accent">·</span> Build <span className="text-site-accent">·</span> Innovate
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="site-glow absolute -inset-6 rounded-[40px] opacity-80 blur-2xl" aria-hidden="true" />
                <div className="relative overflow-hidden rounded-[28px] border border-site-line bg-site-panel shadow-site">
                  <picture>
                    <source
                      type="image/webp"
                      srcSet="/images/hero-workspace-640.webp 640w, /images/hero-workspace.webp 1280w"
                      sizes="(min-width: 1024px) 460px, (min-width: 640px) 560px, 92vw"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/hero-workspace.jpg"
                      alt="Laptop showing code on a dark marble desk beside a green plant"
                      className="aspect-[5/4] w-full object-cover"
                      width={1280}
                      height={1024}
                      fetchPriority="high"
                      decoding="async"
                    />
                  </picture>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050806]/70 via-transparent to-transparent" aria-hidden="true" />
                  <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-site-accent/30 bg-[#050806]/70 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-site-accent backdrop-blur">
                    <Sparkles className="size-3" /> Code · Build · Innovate
                  </div>
                </div>

                <div className="absolute -bottom-6 -left-3 w-[min(260px,80%)] rounded-2xl border border-site-line bg-site-panel/95 p-4 shadow-site backdrop-blur sm:-left-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="site-heading tabular text-[32px] leading-none text-site-accent">{stats.projects}+</p>
                      <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-site-ink">Completed Projects</p>
                      <p className="mt-0.5 text-[11px] text-site-muted">shipped web, API &amp; Android systems</p>
                    </div>
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-site-accent-soft text-site-accent">
                      <Layers className="size-5" />
                    </span>
                  </div>
                </div>

                <div className="absolute -right-2 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-2xl border border-site-line bg-site-panel/95 px-3.5 py-4 shadow-site backdrop-blur sm:flex lg:-right-6">
                  <ShieldCheck className="size-5 text-site-accent" />
                  <p className="tabular font-mono text-[11px] font-semibold text-site-ink">{stats.apks}</p>
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-site-muted">APK builds</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Stats band */}
      <section className="border-y border-site-line bg-site-soft">
        <div className="mx-auto max-w-[1240px] px-4 py-9 sm:px-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <StatTile label="Completed Projects" value={`${stats.projects}+`} hint="with case studies & live links" />
            <StatTile label="Public Repositories" value={repoCount} hint="synced from GitHub" />
            <StatTile label="APK Builds Published" value={stats.apks} hint={`${formatBytes(apkRows.reduce((n, a) => n + a.size, 0))} of release assets`} />
            <StatTile label="Live Applications" value={stats.liveProjects} hint="open in a new tab" />
            <div className="col-span-2 rounded-2xl border border-site-accent/35 bg-site-accent-soft px-4 py-4 sm:col-span-1">
              <p className="site-heading tabular text-[28px] leading-none text-site-accent">100%</p>
              <p className="mt-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-site-ink">Commitment</p>
              <p className="mt-1 text-xs leading-relaxed text-site-muted">every promise checked against shipped code</p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- About + Featured work */}
      <section className="mx-auto max-w-[1240px] px-4 pt-16 sm:px-6 sm:pt-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-4">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">
              <span className="h-px w-6 bg-site-accent/70" aria-hidden="true" /> About Me
            </p>
            <h2 className="site-heading mt-3 text-[30px] leading-[1.12] text-site-ink sm:text-[38px]">
              Turning Ideas Into <span className="italic text-site-accent">Powerful</span> Solutions
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-site-ink2">
              {profile?.bio ||
                `I'm ${settings.display_name}, a ${settings.role_title.toLowerCase()} based in ${settings.location || 'Addis Ababa'}. I build school platforms, hospitality software, document tools and Android apps — from database schema and API design to the interface and the APK in people's hands.`}
            </p>
            <ul className="mt-6 space-y-3">
              {[
                ['Full-Stack Web Development', 'Next.js, React, NestJS & Prisma'],
                ['Android App Development', 'Kotlin, Jetpack Compose & APK releases'],
                ['Cloud & DevOps', 'Vercel, Cloudflare, Docker & GitHub Releases'],
              ].map(([title, sub]) => (
                <li key={title} className="flex items-start gap-3 rounded-xl border border-site-line bg-site-panel px-4 py-3">
                  <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-site-accent" />
                  <div>
                    <p className="text-sm font-semibold text-site-ink">{title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-site-muted">{sub}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/about" className={buttonClass('panel', 'default', 'mt-6')}>
              Learn More About Me <ArrowRight className="size-4" />
            </Link>
          </Reveal>

          <div className="lg:col-span-8">
            <SectionHeading
              eyebrow="Featured Projects"
              title="Selected Work"
              description="Real products with open code, live deployments and downloadable builds."
              action={{ href: '/projects', label: 'View all projects' }}
              className="mb-7"
            />
            <Stagger className="grid gap-5 sm:grid-cols-2">
              {showcase.map((project) => (
                <StaggerItem key={project.slug} className="h-full">
                  <ProjectShowcaseCard project={project} />
                </StaggerItem>
              ))}
            </Stagger>
            {showcase.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-site-line bg-site-panel/60 px-6 py-10 text-center text-sm text-site-muted">
                No projects are published yet. Sign in to the admin dashboard to add the first one.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------- Four-panel row */}
      <section className="mx-auto max-w-[1240px] px-4 pt-16 sm:px-6 sm:pt-20">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {/* My Skills */}
          <Reveal className="flex h-full flex-col rounded-2xl border border-site-line bg-site-panel p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="site-heading text-[21px] text-site-ink">My Skills</h3>
              <span className="grid size-9 place-items-center rounded-xl bg-site-accent-soft text-site-accent">
                <Sparkles className="size-4" />
              </span>
            </div>
            <div className="mt-4 flex flex-1 flex-wrap content-start gap-2">
              {skillChips.map((s) => (
                <span key={s} className="rounded-full border border-site-line bg-site-panel2 px-3 py-1 text-xs font-medium text-site-ink2">
                  {s}
                </span>
              ))}
              {skillChips.length === 0 ? <p className="text-sm text-site-muted">Skills are added from the admin dashboard.</p> : null}
            </div>
            <Link href="/skills" className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-site-accent hover:text-site-ink">
              View All Skills <ArrowRight className="size-4" />
            </Link>
          </Reveal>

          {/* Android Apps */}
          <Reveal delay={0.05} className="flex h-full flex-col rounded-2xl border border-site-line bg-site-panel p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="site-heading text-[21px] text-site-ink">Android Apps</h3>
              <span className="grid size-9 place-items-center rounded-xl bg-site-accent-soft text-site-accent">
                <Smartphone className="size-4" />
              </span>
            </div>
            <div className="mt-4 flex justify-center">
              <div className="relative">
                <div className="site-glow absolute -inset-4 rounded-3xl opacity-70 blur-xl" aria-hidden="true" />
                <div className="relative h-[150px] w-[78px] rounded-[18px] border-[3px] border-site-line2 bg-[#070d09] p-1.5 shadow-site">
                  <div className="mx-auto h-1 w-6 rounded-full bg-white/20" />
                  <div className="site-grid relative mt-2 h-[108px] overflow-hidden rounded-[10px] border border-site-accent/25 bg-site-accent-soft">
                    <span className="absolute left-1/2 top-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl bg-site-accent text-[11px] font-bold text-site-accent-ink">
                      APK
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <ul className="mt-4 space-y-2">
              {pinnedApks.map((apk) => (
                <li key={apk.id} className="flex items-center gap-2 text-[13px] text-site-ink2">
                  <BadgeCheck className="size-4 shrink-0 text-site-accent" />
                  <span className="truncate">
                    {apk.appName || apk.name}
                    {apk.versionName ? <span className="text-site-muted"> v{apk.versionName}</span> : null}
                  </span>
                </li>
              ))}
              {pinnedApks.length === 0 ? <li className="text-[13px] text-site-muted">No APK releases synced yet.</li> : null}
            </ul>
            <Link href="/android" className={buttonClass('accent', 'default', 'mt-5 w-full')}>
              <Download className="size-4" /> Download APKs
            </Link>
            <Link href="/android#verify" className="mt-3 inline-flex items-center justify-center gap-1 text-xs font-semibold text-site-accent transition-colors hover:text-site-ink">
              Verify a downloaded APK in your browser <ArrowRight className="size-3.5" />
            </Link>
          </Reveal>

          {/* Experience */}
          <Reveal delay={0.1} className="flex h-full flex-col rounded-2xl border border-site-line bg-site-panel p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="site-heading text-[21px] text-site-ink">Experience</h3>
              <span className="grid size-9 place-items-center rounded-xl bg-site-accent-soft text-site-accent">
                <Briefcase className="size-4" />
              </span>
            </div>
            <ol className="mt-5 flex-1 space-y-4 border-l border-site-line pl-4">
              {timeline.map((item) => (
                <li key={item.id} className="relative">
                  <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full border-2 border-site-panel bg-site-accent" aria-hidden="true" />
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-site-accent">
                    {formatMonth(item.startDate)} — {formatMonth(item.endDate)}
                  </p>
                  <p className="mt-1 text-[13.5px] font-semibold leading-snug text-site-ink">{item.role}</p>
                  {item.organization ? <p className="mt-0.5 text-xs text-site-muted">{item.organization}</p> : null}
                </li>
              ))}
              {timeline.length === 0 ? <li className="text-sm text-site-muted">Experience entries are added from the admin dashboard.</li> : null}
            </ol>
            <Link href="/experience" className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-site-accent hover:text-site-ink">
              View Experience <ArrowRight className="size-4" />
            </Link>
          </Reveal>

          {/* Certificates */}
          <Reveal delay={0.15} className="flex h-full flex-col rounded-2xl border border-site-line bg-site-panel p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="site-heading text-[21px] text-site-ink">Certificates</h3>
              <span className="grid size-9 place-items-center rounded-xl bg-site-accent-soft text-site-accent">
                <Award className="size-4" />
              </span>
            </div>
            {certificates.length > 0 ? (
              <ul className="mt-4 flex-1 space-y-2.5">
                {certificates.slice(0, 3).map((cert) => (
                  <li key={cert.id} className="rounded-xl border border-site-line bg-site-panel2 px-3.5 py-3">
                    <p className="text-[13.5px] font-semibold leading-snug text-site-ink">{cert.title}</p>
                    <p className="mt-0.5 text-xs text-site-muted">
                      {cert.issuer}
                      {cert.issuedAt ? ` · ${formatMonth(cert.issuedAt.toISOString().slice(0, 7))}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-site-line bg-site-panel2/50 px-4 py-6 text-center">
                <Award className="size-6 text-site-accent/70" />
                <p className="mt-3 text-[13px] font-semibold text-site-ink">Verified credentials only</p>
                <p className="mt-1 text-xs leading-relaxed text-site-muted">
                  No certificates are published yet — nothing is listed until it can be verified.
                </p>
              </div>
            )}
            <Link href="/certificates" className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-site-accent hover:text-site-ink">
              View Certificates <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------------- Live links strip */}
      {stats.liveSites.length > 0 ? (
        <section className="mx-auto max-w-[1240px] px-4 pt-16 sm:px-6 sm:pt-20">
          <SectionHeading
            eyebrow="Live Links"
            title="Open the deployed applications"
            description="Every link opens a running product in a new tab — no mockups pretending to be demos."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stats.liveSites.slice(0, 6).map((site) => (
              <Reveal key={site.slug} className="min-w-0">
                <a
                  href={site.liveUrl as string}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-site-line bg-site-panel p-5 transition-all hover:-translate-y-1 hover:border-site-accent/50 hover:shadow-site"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-site-accent/35 bg-site-accent-soft px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-site-accent">
                      <span className="size-1.5 rounded-full bg-site-accent" /> Live
                    </span>
                    <ArrowUpRight className="size-4 text-site-muted transition-colors group-hover:text-site-accent" />
                  </div>
                  <h3 className="mt-3 text-lg font-semibold tracking-[-0.015em] text-site-ink">{site.title}</h3>
                  <p className="mt-0.5 max-w-full truncate font-mono text-xs text-site-muted">{site.liveUrl}</p>
                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-site-ink2">{site.liveNote || 'Open the deployed application.'}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-site-accent">
                    Open live app <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------- GitHub quick strip */}
      <section className="mx-auto max-w-[1240px] px-4 pt-16 sm:px-6 sm:pt-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-site-line bg-site-panel p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-site-accent-soft text-site-accent">
              <GithubIcon className="size-6" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-site-accent">Open source</p>
              <h2 className="site-heading mt-1.5 text-[24px] leading-tight text-site-ink sm:text-[28px]">
                Browse every repository on GitHub
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-site-ink2">
                {repoCount} public repositories synced from GitHub{profile?.syncedAt ? ` · last synced ${relativeTime(profile.syncedAt)}` : ''}. Code, release assets and APK downloads all live there in the open.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a href={`https://github.com/${settings.github_username}`} target="_blank" rel="noreferrer" className={buttonClass('accent', 'default')}>
              <GithubIcon className="size-4" /> GitHub profile
            </a>
            <Link href="/projects#repositories" className={buttonClass('panel', 'default')}>
              Repositories <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
