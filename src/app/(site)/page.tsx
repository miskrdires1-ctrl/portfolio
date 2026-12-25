import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Braces,
  Code2,
  Layers,
  Mail,
  MapPin,
  Phone,
  Smartphone,
} from 'lucide-react';
import { ProjectCover } from '@/components/site/project-cover';
import { GithubIcon } from '@/components/site/github-icon';
import { Reveal } from '@/components/site/reveal';
import { buttonClass } from '@/components/ui/button';
import {
  getCertificates,
  getExperienceItems,
  getPublicApkRows,
  getPublishedProjects,
  getSkillCategories,
} from '@/lib/queries';
import { getSettings } from '@/lib/settings';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

const TECH_STACK = [
  { name: 'Next.js', src: '/tech/nextjs.svg' },
  { name: 'React', src: '/tech/react.svg' },
  { name: 'TypeScript', src: '/tech/ts.svg' },
  { name: 'Node.js', src: '/tech/node.svg' },
  { name: 'NestJS', src: '/tech/nest.svg' },
  { name: 'PostgreSQL', src: '/tech/postgres.svg' },
  { name: 'Tailwind CSS', src: '/tech/tailwind.svg' },
  { name: 'Prisma', src: '/tech/prisma.svg' },
];

function isReachableLive(url: string | null | undefined): url is string {
  if (!url) return false;
  // Quick tunnels are short-lived; a stored trycloudflare URL is not a stable demo link.
  return !/\.trycloudflare\.com/i.test(url);
}

function shortTitle(title: string) {
  return title.split(' — ')[0];
}

export default async function HomePage() {
  const [projects, apkRows, categories, settings, experience, certificates] = await Promise.all([
    getPublishedProjects(),
    getPublicApkRows(),
    getSkillCategories(),
    getSettings(),
    getExperienceItems(),
    getCertificates(),
  ]);

  const featured = projects.filter((p) => p.featured);
  const liveFeatured = featured.filter((p) => isReachableLive(p.liveUrl));
  const otherFeatured = featured.filter((p) => !isReachableLive(p.liveUrl));
  const showcase = [...liveFeatured, ...otherFeatured].slice(0, 3);

  const sortedApks = [...apkRows].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return new Date(b.builtAt ?? b.publishedAt ?? 0).getTime() - new Date(a.builtAt ?? a.publishedAt ?? 0).getTime();
  });
  const heroApk = sortedApks.find((a) => /schoollink/i.test(a.appName ?? '')) ?? sortedApks[0];
  const heroApkCategory = projects.find((p) => p.slug === heroApk?.projectSlug)?.category ?? 'Android app';
  const timeline = experience.slice(0, 3);

  const aboutText = `I'm ${settings.display_name}, a full-stack developer based in ${settings.location || 'Addis Ababa'}. I build school platforms, hospitality systems, document tools and Android apps — from database schema and API design to the interface and the APK in people's hands.`;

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
      <section className="relative overflow-hidden">
        <div className="site-glow absolute -top-44 right-[-12%] h-[620px] w-[760px] rounded-full opacity-80 blur-2xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1240px] px-4 pb-6 pt-10 sm:px-6 sm:pt-14 lg:pb-10">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-site-line bg-site-panel/70 px-3.5 py-1.5 text-[12px] font-medium text-site-ink2 backdrop-blur">
                <span className="size-1.5 rounded-full bg-site-accent" />
                {settings.role_title}
              </p>

              <h1 className="site-heading mt-6 text-[44px] leading-[1.04] sm:text-[58px] xl:text-[66px]">
                <span className="text-gradient-accent block pb-1.5">{settings.display_name}</span>
                <span className="mt-1 block text-[26px] leading-[1.15] text-site-ink sm:text-[33px] xl:text-[37px]">{settings.role_title}</span>
              </h1>

              <p className="mt-5 max-w-lg text-[15.5px] leading-relaxed text-site-ink2">{settings.site_tagline}</p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/projects" className={buttonClass('accent', 'lg')}>
                  Explore My Work <ArrowRight className="size-4" />
                </Link>
                <Link href="/contact" className={buttonClass('accentOutline', 'lg')}>
                  <Mail className="size-4 text-site-accent" /> Contact Me
                </Link>
              </div>

              <p className="mt-8 inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em] text-site-muted">
                <span className="h-px w-6 bg-site-accent/70" aria-hidden="true" />
                Build <span className="text-site-accent">·</span> Innovate <span className="text-site-accent">·</span> Scale
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-[560px]">
                <div
                  className="absolute -inset-x-10 -inset-y-8 rounded-[48px] bg-[radial-gradient(58%_58%_at_60%_45%,rgba(61,220,151,0.34),transparent_70%)] blur-2xl"
                  aria-hidden="true"
                />
                <div className="relative overflow-hidden rounded-[28px] border border-site-line/80 shadow-site">
                  <picture>
                    <source
                      type="image/webp"
                      srcSet="/images/hero-workspace-640.webp 640w, /images/hero-workspace.webp 1280w"
                      sizes="(min-width: 1024px) 560px, 92vw"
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
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050a08]/60 via-transparent to-transparent" aria-hidden="true" />
                </div>

                <div className="absolute -left-4 top-[15%] hidden items-center gap-3 rounded-2xl border border-site-line bg-site-panel/85 px-4 py-3 shadow-site backdrop-blur-xl sm:flex">
                  <span className="grid size-9 place-items-center rounded-xl bg-site-accent-soft text-site-accent">
                    <Code2 className="size-[18px]" />
                  </span>
                  <span>
                    <span className="block text-[13px] font-semibold leading-tight text-site-ink">Clean Code</span>
                    <span className="block text-[11px] leading-tight text-site-muted">Better Solutions</span>
                  </span>
                </div>

                <div className="absolute right-[-10px] top-[10%] hidden flex-col items-center gap-1.5 rounded-2xl border border-site-line bg-site-panel/85 px-3 py-2.5 shadow-site backdrop-blur-xl sm:flex">
                  <Braces className="size-4 text-site-accent" />
                </div>
                <div className="absolute bottom-[8%] right-[-10px] hidden flex-col items-center gap-1.5 rounded-2xl border border-site-line bg-site-panel/85 px-3 py-2.5 shadow-site backdrop-blur-xl sm:flex">
                  <Layers className="size-4 text-site-accent" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------- Featured projects */}
      <section className="mx-auto max-w-[1240px] px-4 pt-14 sm:px-6 sm:pt-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-3">
            <p className="text-[13px] font-semibold text-site-accent">My Projects</p>
            <h2 className="site-heading mt-2 text-[32px] leading-[1.08] text-site-ink sm:text-[38px]">
              Featured
              <br />
              Projects
            </h2>
            <p className="mt-3.5 max-w-xs text-sm leading-relaxed text-site-ink2">
              A selection of my best work, built with passion and professionalism.
            </p>
            <Link href="/projects" className={buttonClass('panel', 'default', 'mt-6')}>
              View All Projects <ArrowRight className="size-4" />
            </Link>
          </Reveal>

          <div className="lg:col-span-9">
            {showcase.length > 0 ? (
              <Reveal delay={0.05}>
                <div className="grid gap-4 sm:grid-cols-3">
                  {showcase.map((project) => {
                    const repoLink =
                      ('repoUrl' in project && (project as { repoUrl?: string | null }).repoUrl) ||
                      (project.githubRepo ? `https://github.com/${project.githubRepo}` : null);
                    const live = isReachableLive(project.liveUrl);
                    return (
                      <article
                        key={project.slug}
                        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-site-line bg-site-panel transition-all duration-300 hover:-translate-y-1 hover:border-site-accent/40 hover:shadow-site"
                      >
                        <Link href={`/projects/${project.slug}`} className="block p-2.5 pb-0" tabIndex={-1} aria-hidden="true">
                          <div className="overflow-hidden rounded-xl border border-site-line2">
                            <ProjectCover
                              title={shortTitle(project.title)}
                              category={project.category}
                              seed={project.slug}
                              repoPath={project.githubRepo}
                              tech={project.techStack}
                              className="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          </div>
                        </Link>
                        <div className="flex flex-1 flex-col p-4 pt-3.5">
                          <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-site-ink">
                            <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-site-accent">
                              {shortTitle(project.title)}
                            </Link>
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-site-ink2">{project.tagline}</p>
                          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-[13px] font-semibold">
                            {live ? (
                              <a href={project.liveUrl as string} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-site-accent transition-colors hover:text-site-ink">
                                Live Demo <ArrowUpRight className="size-3.5" />
                              </a>
                            ) : (
                              <Link href={`/projects/${project.slug}`} className="inline-flex items-center gap-1 text-site-accent transition-colors hover:text-site-ink">
                                Case Study <ArrowRight className="size-3.5" />
                              </Link>
                            )}
                            {repoLink ? (
                              <a href={repoLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-site-ink2 transition-colors hover:text-site-accent">
                                <GithubIcon className="size-3.5" /> GitHub
                              </a>
                            ) : null}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </Reveal>
            ) : (
              <p className="rounded-2xl border border-dashed border-site-line bg-site-panel/60 px-6 py-10 text-center text-sm text-site-muted">
                No projects are published yet. Sign in to the admin dashboard to add the first one.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- Tech stack */}
      <section className="mx-auto max-w-[1240px] px-4 pt-16 sm:px-6">
        <Reveal>
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-3">
              <p className="text-[13px] font-semibold text-site-accent">Tech Stack</p>
              <h2 className="site-heading mt-2 text-[30px] leading-[1.1] text-site-ink sm:text-[34px]">
                Technologies
                <br />I Work With
              </h2>
              <p className="mt-3.5 max-w-xs text-sm leading-relaxed text-site-ink2">Modern tools and technologies for building scalable solutions.</p>
            </div>
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-8 lg:col-span-9">
              {TECH_STACK.map((t) => (
                <div
                  key={t.name}
                  className="flex flex-col items-center gap-2.5 rounded-2xl border border-site-line bg-site-panel px-2 py-5 text-center transition-all duration-200 hover:-translate-y-1 hover:border-site-accent/40 hover:shadow-site"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.src} alt="" width={38} height={38} className="size-[38px]" loading="lazy" decoding="async" />
                  <span className="text-[11.5px] font-medium text-site-ink2">{t.name}</span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------------------------------------------- About + Experience cards */}
      <section className="mx-auto max-w-[1240px] px-4 pt-12 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-2">
          <Reveal className="min-w-0">
            <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-site-line bg-site-panel sm:flex-row">
              <div className="relative h-48 shrink-0 sm:h-auto sm:w-[210px]">
                <picture>
                  <source type="image/webp" srcSet="/images/about-building.webp" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/about-building.jpg"
                    alt="Modern glass office building at night with emerald light reflections"
                    className="absolute inset-0 h-full w-full object-cover"
                    width={720}
                    height={720}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <p className="text-[13px] font-semibold text-site-accent">About Me</p>
                <h2 className="site-heading mt-2 text-[23px] leading-[1.15] text-site-ink sm:text-[26px]">Passionate Developer Focused on Impact</h2>
                <p className="mt-3 text-sm leading-relaxed text-site-ink2">{aboutText}</p>
                <div className="mt-auto pt-5">
                  <Link href="/about" className={buttonClass('panel', 'sm')}>
                    Learn More <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            </article>
          </Reveal>

          <Reveal delay={0.05} className="min-w-0">
            <article className="flex h-full flex-col rounded-2xl border border-site-line bg-site-panel p-6 sm:p-7">
              <p className="text-[13px] font-semibold text-site-accent">Experience</p>
              <h2 className="site-heading mt-2 text-[23px] leading-[1.15] text-site-ink sm:text-[26px]">My professional journey</h2>
              {timeline.length > 0 ? (
                <ol className="mt-6 space-y-5 border-l border-site-line pl-6">
                  {timeline.map((item) => (
                    <li key={item.id} className="relative">
                      <span
                        className="absolute -left-[29px] top-1 size-2.5 rounded-full bg-site-accent shadow-[0_0_0_4px_var(--site-accent-soft)]"
                        aria-hidden="true"
                      />
                      <p className="text-[14px] font-semibold leading-snug text-site-ink">{item.role}</p>
                      <p className="mt-0.5 text-xs text-site-muted">
                        {item.organization}
                        {item.location ? ` · ${item.location}` : ''}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-5 text-sm text-site-muted">Experience entries are added from the admin dashboard.</p>
              )}
              <div className="mt-auto pt-5">
                <Link href="/experience" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-site-accent transition-colors hover:text-site-ink">
                  View Experience <ArrowRight className="size-4" />
                </Link>
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------ Certificates + Android Apps */}
      <section className="mx-auto max-w-[1240px] px-4 pt-5 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-2">
          <Reveal className="min-w-0">
            <article className="flex h-full flex-col rounded-2xl border border-site-line bg-site-panel p-6 sm:p-7">
              <p className="text-[13px] font-semibold text-site-accent">Certificates</p>
              <h2 className="site-heading mt-2 text-[23px] leading-[1.15] text-site-ink sm:text-[26px]">Verified Credentials</h2>
              {certificates.length > 0 ? (
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {certificates.slice(0, 3).map((cert) => (
                    <div key={cert.id} className="flex flex-col rounded-xl border border-site-line bg-site-panel2/60 p-3">
                      {cert.mediaId ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={`/api/media/${cert.mediaId}`}
                          alt={`${cert.title} certificate`}
                          className="aspect-[4/3] w-full rounded-lg border border-site-line bg-white object-contain"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="grid aspect-[4/3] w-full place-items-center rounded-lg border border-site-line2 bg-site-bg-soft text-site-accent">
                          <Award className="size-6" />
                        </div>
                      )}
                      <p className="mt-2 line-clamp-2 text-[12px] font-semibold leading-snug text-site-ink">{cert.title}</p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-site-muted">{cert.issuer}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 flex flex-1 flex-col items-start gap-3 rounded-xl border border-dashed border-site-line bg-site-panel2/40 p-5">
                  <span className="grid size-10 place-items-center rounded-xl bg-site-accent-soft text-site-accent">
                    <Award className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-site-ink">Verified credentials only</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-site-muted">
                      No certificates are published yet — nothing is listed until it can be verified.
                    </p>
                  </div>
                </div>
              )}
              <div className="mt-auto pt-5">
                <Link href="/certificates" className={buttonClass('panel', 'sm')}>
                  View All Certificates <ArrowRight className="size-4" />
                </Link>
              </div>
            </article>
          </Reveal>

          <Reveal delay={0.05} className="min-w-0">
            <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-site-line bg-site-panel p-6 sm:p-7">
              <div className="relative z-10 max-w-[68%]">
                <p className="text-[13px] font-semibold text-site-accent">Android Apps</p>
                <h2 className="site-heading mt-2 text-[23px] leading-[1.15] text-site-ink sm:text-[26px]">Powerful Mobile Applications</h2>
                <p className="mt-3 text-sm leading-relaxed text-site-ink2">
                  Explore my Android apps designed for education and productivity.
                </p>
                <div className="mt-6">
                  <Link href="/android" className={buttonClass('panel', 'sm')}>
                    View All APKs <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>

              <div className="pointer-events-none absolute -bottom-12 -right-3 hidden w-[160px] rotate-[16deg] sm:block" aria-hidden="true">
                <div className="rounded-[28px] border-[5px] border-[#1b2b25] bg-[#08120f] p-2 shadow-site">
                  <div className="rounded-[19px] bg-[radial-gradient(95%_70%_at_50%_0%,rgba(61,220,151,0.34),rgba(8,18,15,0)_72%)] px-3 pb-6 pt-7 text-center">
                    <span className="bg-gradient-accent mx-auto grid size-12 place-items-center rounded-2xl text-site-accent-ink">
                      <Smartphone className="size-5" />
                    </span>
                    <p className="mt-3 text-[13px] font-bold text-white">{heroApk?.appName || 'SchoolLink'}</p>
                    <p className="mt-0.5 text-[9.5px] leading-tight text-white/55">
                      {heroApk?.versionName ? `v${heroApk.versionName}` : 'Android app'} · {heroApkCategory}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------- Contact band */}
      <section className="mx-auto max-w-[1240px] px-4 pt-16 sm:px-6">
        <Reveal>
          <div className="grid items-center gap-8 rounded-2xl border border-site-line bg-site-panel p-6 sm:p-8 lg:grid-cols-[1fr_auto_auto] lg:gap-10">
            <div>
              <p className="text-[13px] font-semibold text-site-accent">Let&apos;s Work Together</p>
              <h2 className="site-heading mt-2 text-[30px] leading-tight text-site-ink sm:text-[38px]">Have a project in mind?</h2>
              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-site-ink2">I&apos;m always open to collaborating on exciting ideas.</p>
            </div>
            <Link href="/contact" className={buttonClass('accent', 'lg', 'shrink-0')}>
              Contact Me <ArrowRight className="size-4" />
            </Link>
            <ul className="space-y-3 border-t border-site-line pt-6 text-sm text-site-ink2 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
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
