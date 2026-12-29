import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Briefcase, Cog, Download, Layers, Mail, MapPin, Phone, Rocket } from 'lucide-react';
import { Reveal } from '@/components/site/reveal';
import { ContactForm } from '@/components/site/contact-form';
import { GithubIcon } from '@/components/site/github-icon';
import { LinkedInIcon } from '@/components/site/linkedin-icon';
import { durationLabel, periodLabel, type JourneyItem } from '@/components/site/home-sections';
import type { AppEntry } from '@/lib/apps';
import { formatBytes, formatDate } from '@/lib/utils';

/* Shared look for the cream home sections: white cards, charcoal pills, tan accents. */
const CARD = 'rounded-2xl border border-[#1c1b19]/10 bg-white shadow-[0_26px_60px_-46px_rgba(40,32,20,0.5)]';
const CARD_HOVER =
  'transition-all duration-150 hover:-translate-y-0.5 hover:border-[#a27e55]/50 hover:shadow-[0_20px_40px_-28px_rgba(40,32,20,0.55)]';
const ICON_TILE = 'grid size-9 shrink-0 place-items-center rounded-xl border border-[#e4dac8] bg-[#efe8db] text-[#8a6a45]';
const PILL_BLACK =
  'btn-sheen inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#141518] px-5 text-[13px] font-semibold text-white shadow-[0_14px_30px_-16px_rgba(20,21,24,0.8)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-black active:translate-y-0 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a27e55]';
const PILL_OUTLINE =
  'inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#1c1b19]/20 bg-white px-5 text-[13px] font-semibold text-[#1b1c1e] transition-colors duration-150 hover:border-[#1c1b19] hover:bg-[#1c1b19] hover:text-white active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a27e55]';
const SECTION = 'mx-auto max-w-[1334px] px-5 py-12 sm:px-8 sm:py-14 lg:px-[52px] lg:py-[58px]';

const DOTS = ['#4f8a66', '#3f74a8', '#7b61a8', '#c08a2e', '#b0603f', '#2f8a86'];

function dotFor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return DOTS[hash % DOTS.length];
}

function initialsOf(name: string) {
  const words = name
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'A';
  const first = words[0];
  if (words.length > 1) {
    if (first.length <= 4 && first === first.toUpperCase()) return first;
    return `${first.charAt(0)}${words[1].charAt(0)}`.toUpperCase();
  }
  const caps = first.match(/[A-Z]/g) ?? [];
  return (caps.length >= 2 ? caps.slice(0, 2).join('') : first.charAt(0)).toUpperCase();
}

function HomeHead({
  title,
  subtitle,
  href,
  label,
}: {
  title: string;
  subtitle: string;
  href?: string;
  label?: string;
}) {
  return (
    <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
      <div className="max-w-[660px]">
        <h2 className="flex gap-3 font-hero text-[27px] font-semibold leading-[1.12] tracking-[-0.015em] text-[#1b1c1e] sm:text-[33px]">
          <span className="mt-[5px] w-[3px] shrink-0 self-stretch rounded-full bg-[#1b1c1e] sm:mt-[6px]" aria-hidden="true" />
          <span>{title}</span>
        </h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#6e685e] sm:pl-[15px] sm:text-[14px]">{subtitle}</p>
      </div>
      {href && label ? (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-1.5 self-start text-[13px] font-semibold text-[#1b1c1e] transition-colors hover:text-[#a27e55] sm:self-auto sm:pb-0.5"
        >
          {label}
          <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      ) : null}
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Projects & case studies                                             */
/* ------------------------------------------------------------------ */

export type HomeShot = { id: string; url: string; caption: string | null };

export type HomeFeatured = {
  slug: string;
  title: string;
  tagline: string;
  category: string;
  year: number | null;
  status: string;
  role: string | null;
  liveUrl: string | null;
  repoUrl: string | null;
  techStack: string[];
  features: string[];
  shots: HomeShot[];
};

export type HomeMiniProject = {
  slug: string;
  label: string;
  sub?: string | null;
  fullTitle: string;
  category: string;
  year: number | null;
  status: string;
  screenshotUrl: string | null;
  techStack: string[];
};

function pickBullets(features: string[]): string[] {
  if (features.length <= 3) return features;
  return features
    .map((text, i) => ({ text, i }))
    .sort((a, b) => a.text.length - b.text.length)
    .slice(0, 3)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.text);
}

function MiniThumb({ p }: { p: HomeMiniProject }) {
  if (p.screenshotUrl) {
    return (
      <Image
        src={p.screenshotUrl}
        alt=""
        aria-hidden="true"
        width={480}
        height={300}
        sizes="(min-width: 1024px) 150px, 40vw"
        className="aspect-[16/10] w-full object-cover object-top"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex aspect-[16/10] w-full items-center justify-center bg-[linear-gradient(135deg,#f3ecdf_0%,#e7dcc8_100%)]"
    >
      <span className="font-hero text-[19px] font-semibold tracking-[0.02em] text-[#8a6a45]">
        {initialsOf(p.label.replace(/\(.*?\)/g, '').trim())}
      </span>
    </span>
  );
}

export function HomeProjects({
  featured,
  more,
  otherCount,
  totalProjects,
}: {
  featured: HomeFeatured | null;
  more: HomeMiniProject[];
  otherCount: number;
  totalProjects: number;
}) {
  if (!featured) return null;
  const shots = featured.shots.slice(0, 2);
  const hasShots = shots.length > 0;
  const bullets = pickBullets(featured.features);
  return (
    <section id="projects" data-home-section="projects" className="scroll-mt-24">
      <div className={SECTION}>
        <HomeHead
          title="Projects & Case Studies"
          subtitle="Web platforms, Android applications, and enterprise digital systems designed with clean architecture."
          href="/projects"
          label="View All Projects"
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-12 lg:gap-6">
          <Reveal className={hasShots ? 'lg:col-span-5' : 'lg:col-span-7'}>
            <article data-home-featured={featured.slug} className={`${CARD} flex h-full flex-col p-6 sm:p-7`}>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#8a6a45]">
                Featured case study
                <span className="mx-1.5 text-[#c9a97f]" aria-hidden="true">
                  ·
                </span>
                {featured.category}
                {featured.year ? (
                  <>
                    <span className="mx-1.5 text-[#c9a97f]" aria-hidden="true">
                      ·
                    </span>
                    {featured.year}
                  </>
                ) : null}
              </p>
              <h3 className="site-heading mt-3 text-[25px] leading-[1.1] text-[#1b1c1e] sm:text-[29px]">{featured.title}</h3>
              <p className="mt-3 text-[13.5px] leading-[1.6] text-[#4a473f]">{featured.tagline}</p>
              {bullets.length > 0 ? (
                <ul className="mt-4 space-y-2">
                  {bullets.map((b) => (
                    <li key={b} className="flex gap-2 text-[12.5px] leading-[1.55] text-[#3a3833]">
                      <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[#a27e55]" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-6">
                {featured.liveUrl ? (
                  <a href={featured.liveUrl} target="_blank" rel="noreferrer" data-home-live className={PILL_BLACK}>
                    Live Demo
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}
                <Link href={`/projects/${featured.slug}`} data-home-case-study className={PILL_OUTLINE}>
                  View Case Study
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          </Reveal>

          {hasShots ? (
            <Reveal className="lg:col-span-4" delay={0.06}>
              <div data-home-shots className="grid h-full content-start gap-4">
                {shots.map((shot) => (
                  <figure key={shot.id} className={`${CARD} overflow-hidden`}>
                    <Image
                      src={shot.url}
                      alt={`${featured.title} — ${shot.caption || 'application screenshot'}`}
                      width={1280}
                      height={800}
                      sizes="(min-width: 1024px) 400px, 100vw"
                      className="aspect-[16/10] w-full object-cover object-top"
                    />
                    {shot.caption ? (
                      <figcaption className="border-t border-[#1c1b19]/8 px-3.5 py-2.5 text-[11.5px] text-[#6e685e]">{shot.caption}</figcaption>
                    ) : null}
                  </figure>
                ))}
              </div>
            </Reveal>
          ) : null}

          <Reveal className={hasShots ? 'lg:col-span-3' : 'lg:col-span-5'} delay={0.12}>
            <div data-home-more>
              <h3 className="text-[14.5px] font-semibold text-[#1b1c1e]">More Selected Works</h3>
              <ul className="mt-3.5 grid grid-cols-2 gap-2.5">
                {more.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/projects/${p.slug}`}
                      data-home-more-card={p.slug}
                      title={p.fullTitle}
                      className={`group flex h-full flex-col overflow-hidden rounded-xl border border-[#1c1b19]/10 bg-white ${CARD_HOVER}`}
                    >
                      <span className="block overflow-hidden">
                        <MiniThumb p={p} />
                      </span>
                      <span className="flex items-start gap-1.5 px-2.5 py-2">
                        <span className="mt-[5px] size-1.5 shrink-0 rounded-full" style={{ backgroundColor: dotFor(p.slug) }} aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-2 block text-[11.5px] font-semibold leading-[1.3] text-[#1b1c1e]">{p.label}</span>
                          {p.sub ? <span className="mt-0.5 line-clamp-2 block text-[10px] leading-[1.35] text-[#7a756c]">{p.sub}</span> : null}
                        </span>
                        <ArrowRight
                          className="mt-0.5 size-3 shrink-0 text-[#a27e55] transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p data-home-more-note className="mt-3.5 text-[11.5px] leading-relaxed text-[#7a756c]">
                {more.length} of {otherCount} other case studies shown.{' '}
                <Link href="/projects" className="font-semibold text-[#8a6a45] underline-offset-2 hover:underline">
                  See all {totalProjects} →
                </Link>
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Certificates & achievements                                         */
/* ------------------------------------------------------------------ */

export type HomeCert = {
  id: string;
  title: string;
  issuer: string;
  issuedAt: string | null;
  credentialUrl: string | null;
  imageUrl: string | null;
};

export function HomeCertificates({ items, total, verified }: { items: HomeCert[]; total: number; verified: number }) {
  if (items.length === 0) return null;
  return (
    <section id="certificates" data-home-section="certificates" className="scroll-mt-24">
      <div className={SECTION}>
        <HomeHead
          title="Certificates & Achievements"
          subtitle="Professional recognitions and certifications earned along my software development journey."
          href="/certificates"
          label="View All Certificates"
        />
        <ul className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {items.map((c, i) => {
            const external = Boolean(c.credentialUrl);
            const body = (
              <>
                <span className="block overflow-hidden rounded-xl bg-[#f6f1e8]">
                  {c.imageUrl ? (
                    <Image
                      src={c.imageUrl}
                      alt={`${c.title} — certificate issued by ${c.issuer}`}
                      width={640}
                      height={480}
                      sizes="(min-width: 1024px) 190px, (min-width: 640px) 30vw, 45vw"
                      className="aspect-[4/3] w-full object-contain"
                    />
                  ) : (
                    <span className="flex aspect-[4/3] items-center justify-center font-hero text-xl text-[#8a6a45]" aria-hidden="true">
                      {c.issuer.charAt(0)}
                    </span>
                  )}
                </span>
                <span className="mt-2.5 flex items-center gap-1.5 px-1 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#6e685e]">
                  <span className="size-1.5 shrink-0 rounded-full bg-[#a27e55]" aria-hidden="true" />
                  <span className="truncate">{c.issuer}</span>
                </span>
                <span className="mt-1 flex items-start justify-between gap-2 px-1 pb-1">
                  <span className="line-clamp-3 text-[12px] font-semibold leading-snug text-[#1b1c1e]">{c.title}</span>
                  <ArrowRight
                    className="mt-0.5 size-3.5 shrink-0 text-[#a27e55] transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </>
            );
            const cls = `group flex h-full flex-col p-2.5 ${CARD} ${CARD_HOVER}`;
            return (
              <Reveal key={c.id} as="li" delay={Math.min(i * 0.04, 0.2)} className="h-full">
                {external ? (
                  <a
                    href={c.credentialUrl as string}
                    target="_blank"
                    rel="noreferrer"
                    data-home-cert={c.id}
                    data-verified="true"
                    title={`${c.title} — verify at ${c.issuer}`}
                    className={cls}
                  >
                    {body}
                  </a>
                ) : (
                  <Link
                    href="/certificates"
                    data-home-cert={c.id}
                    data-verified="false"
                    title={`${c.title} — open the credential archive`}
                    className={cls}
                  >
                    {body}
                  </Link>
                )}
              </Reveal>
            );
          })}
        </ul>
        <p data-home-certs-note className="mt-4 text-[12px] text-[#7a756c]">
          Showing {items.length} of {total} certificates. {verified} carry a public verification link; cards without one open the credential archive.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Android applications                                                */
/* ------------------------------------------------------------------ */

function PhoneMock({ app }: { app: AppEntry }) {
  const version = app.latest.versionName;
  return (
    <div className="mx-auto w-[150px] sm:mx-0 sm:w-full sm:max-w-[164px]" aria-hidden="true">
      <div className="relative rounded-[2rem] border border-[#1c1b19]/15 bg-[#141518] p-[7px] shadow-[0_26px_44px_-26px_rgba(20,21,24,0.7)]">
        <div className="relative flex aspect-[9/18] flex-col items-center justify-center gap-2 overflow-hidden rounded-[1.6rem] bg-[radial-gradient(120%_80%_at_20%_0%,#2c3138_0%,#15171a_58%,#0e1012_100%)] px-3 text-center">
          <span className="absolute left-1/2 top-2 h-[13px] w-[50px] -translate-x-1/2 rounded-full bg-black/80" />
          <span className="grid size-12 place-items-center rounded-2xl border border-white/15 bg-white/10 font-hero text-[16px] font-semibold text-[#e9dcc4]">
            {initialsOf(app.name)}
          </span>
          <p className="font-hero text-[16px] font-semibold leading-tight text-white">{app.name}</p>
          {app.packages[0] ? <p className="break-all font-mono text-[8.5px] leading-relaxed text-white/55">{app.packages[0]}</p> : null}
          <span className="mt-1 rounded-full border border-[#c9a97f]/40 bg-[#c9a97f]/15 px-2 py-0.5 font-mono text-[9px] text-[#e9dcc4]">
            {version ? `v${version}` : 'APK'}
          </span>
          <span className="absolute inset-x-0 bottom-1.5 mx-auto h-[3px] w-12 rounded-full bg-white/25" />
        </div>
      </div>
    </div>
  );
}

function AppCard({ app }: { app: AppEntry }) {
  const latest = app.latest;
  const highlights = app.highlights ?? [];
  const meta = [
    latest.versionName ? `v${latest.versionName}` : null,
    formatBytes(latest.size),
    app.latestDate ? formatDate(app.latestDate, { day: false }) : null,
    `${app.builds.length} ${app.builds.length === 1 ? 'build' : 'builds'}`,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <article
      data-home-app={app.slug}
      className={`${CARD} grid h-full gap-5 p-5 sm:grid-cols-[150px_minmax(0,1fr)] sm:items-center sm:p-6 lg:grid-cols-[164px_minmax(0,1fr)]`}
    >
      <PhoneMock app={app} />
      <div className="flex min-w-0 flex-col self-stretch">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#e4dac8] bg-[#efe8db] font-hero text-[15px] font-semibold text-[#8a6a45]"
          >
            {initialsOf(app.name)}
          </span>
          <div className="min-w-0">
            <h3 className="site-heading text-[21px] leading-tight text-[#1b1c1e] sm:text-[23px]">{app.name}</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#6e685e]">{app.tagline}</p>
          </div>
        </div>
        {highlights.length > 0 ? (
          <ul className="mt-4 space-y-1.5">
            {highlights.map((h) => (
              <li key={h} className="flex gap-2 text-[12.5px] leading-[1.55] text-[#3a3833]">
                <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[#a27e55]" aria-hidden="true" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <p data-home-app-meta className="mt-4 font-mono text-[11px] tracking-[0.01em] text-[#7a756c]">
          {meta}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-4">
          <a
            href={latest.downloadUrl}
            target="_blank"
            rel="noreferrer"
            download
            data-home-app-download={app.slug}
            className={PILL_BLACK}
            aria-label={`Download ${app.name}${latest.versionName ? ` version ${latest.versionName}` : ''} APK (${formatBytes(latest.size)})`}
          >
            <Download className="size-3.5" aria-hidden="true" />
            Download APK
          </a>
          <Link href={`/android/${app.slug}`} data-home-app-details={app.slug} className={PILL_OUTLINE}>
            View Details
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function HomeApps({
  apps,
  others,
  totalApps,
  totalBuilds,
}: {
  apps: AppEntry[];
  others: AppEntry[];
  totalApps: number;
  totalBuilds: number;
}) {
  if (apps.length === 0) return null;
  return (
    <section id="android" data-home-section="android" className="scroll-mt-24">
      <div className={SECTION}>
        <HomeHead
          title="Android Applications"
          subtitle="Native mobile applications developed for educational and enterprise systems."
          href="/android"
          label="View All Apps"
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-2 lg:gap-6">
          {apps.map((app, i) => (
            <Reveal key={app.slug} delay={Math.min(i * 0.06, 0.12)} className="h-full">
              <AppCard app={app} />
            </Reveal>
          ))}
        </div>
        {others.length > 0 ? (
          <div data-home-other-apps className="mt-6 flex flex-wrap items-center gap-2.5">
            <span className="text-[12.5px] font-semibold text-[#1b1c1e]">Other Applications:</span>
            {others.map((a) => (
              <Link
                key={a.slug}
                href={`/android/${a.slug}`}
                data-home-other-app={a.slug}
                className="group inline-flex items-center gap-1.5 rounded-full border border-[#1c1b19]/12 bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#3a3833] transition-colors hover:border-[#a27e55] hover:text-[#8a6a45]"
              >
                <span className="size-1.5 rounded-full bg-[#a27e55]/70" aria-hidden="true" />
                {a.name}
                <ArrowRight className="size-3 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            ))}
          </div>
        ) : null}
        <p data-home-apps-note className="mt-4 text-[12px] text-[#7a756c]">
          {totalBuilds} published builds across {totalApps} applications — every app page lists each version with its size, build date and SHA-256 checksum.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Professional experience & technical leadership                      */
/* ------------------------------------------------------------------ */

function ExperienceRow({ item }: { item: JourneyItem }) {
  return (
    <li data-home-exp-item={item.id} className="py-3 first:pt-0 last:pb-0">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8a6a45]">
        {periodLabel(item)}
        <span className="mx-1 text-[#c9a97f]" aria-hidden="true">
          ·
        </span>
        {durationLabel(item.startDate, item.endDate)}
      </p>
      <h4 className="mt-1 text-[13.5px] font-semibold leading-snug text-[#1b1c1e]">{item.role}</h4>
      <p className="mt-0.5 text-[11.5px] font-medium text-[#6e685e]">{item.organization}</p>
      <p className="mt-1 line-clamp-2 text-[12px] leading-[1.55] text-[#4a473f]">{item.summary}</p>
    </li>
  );
}

export function HomeExperience({ independent, employment }: { independent: JourneyItem[]; employment: JourneyItem[] }) {
  return (
    <section id="experience" data-home-section="experience" className="scroll-mt-24">
      <div className={SECTION}>
        <HomeHead
          title="Professional Experience & Technical Leadership"
          subtitle="A chronological record of full-stack engineering roles, software systems architecture, and independent products."
          href="/experience"
          label="View All Experience"
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,0.72fr)] lg:gap-6">
          <Reveal className="h-full lg:self-start">
            <div data-home-employment className={`${CARD} flex flex-col p-6 sm:p-7`}>
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className={`${ICON_TILE} size-10`}>
                  <Briefcase className="size-[18px]" />
                </span>
                <h3 className="site-heading text-[19px] text-[#1b1c1e]">Professional Employment</h3>
              </div>
              {employment.length > 0 ? (
                <ol className="mt-5 divide-y divide-[#1c1b19]/8">
                  {employment.map((item) => (
                    <ExperienceRow key={item.id} item={item} />
                  ))}
                </ol>
              ) : (
                <div data-home-employment-empty className="mt-5 rounded-xl border border-dashed border-[#1c1b19]/15 bg-[#faf8f3] p-4">
                  <p className="text-[13.5px] font-medium text-[#1b1c1e]">No employment or organizational roles are published yet.</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#6e685e]">
                    This card is reserved for verified employment and organizational roles. Until one is added, only the independent products alongside are
                    listed here.
                  </p>
                </div>
              )}
              <Link
                href="/experience"
                className="mt-5 inline-flex items-center gap-1.5 self-start text-[12.5px] font-semibold text-[#8a6a45] transition-colors hover:text-[#1b1c1e]"
              >
                Full experience record
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <Reveal className="h-full" delay={0.06}>
            <div data-home-independent className={`${CARD} h-full p-6 sm:p-7`}>
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className={`${ICON_TILE} size-10`}>
                  <Rocket className="size-[18px]" />
                </span>
                <h3 className="site-heading text-[19px] text-[#1b1c1e]">Independent Products</h3>
                <span className="ml-auto rounded-full border border-[#e4dac8] bg-[#faf6ef] px-2.5 py-0.5 font-mono text-[10.5px] text-[#8a6a45]">
                  {independent.length}
                </span>
              </div>
              {independent.length > 0 ? (
                <ol className="mt-5 divide-y divide-[#1c1b19]/8">
                  {independent.map((item) => (
                    <ExperienceRow key={item.id} item={item} />
                  ))}
                </ol>
              ) : (
                <p className="mt-5 text-[13px] text-[#6e685e]">No independent products are published yet.</p>
              )}
            </div>
          </Reveal>

          <Reveal className="hidden h-full lg:block" delay={0.12}>
            <div className="flex h-full items-center justify-center">
              <Image
                src="/images/experience-illustration.webp"
                alt=""
                aria-hidden="true"
                width={1024}
                height={768}
                sizes="(min-width: 1024px) 340px, 100vw"
                className="h-auto w-full max-w-[360px] object-contain"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export function HomeAbout({ city }: { city: string }) {
  const cards = [
    {
      icon: Cog,
      title: 'Engineering Philosophy',
      text: 'Write clean, maintainable code. Build for scalability, performance, and people.',
    },
    {
      icon: Layers,
      title: 'Technical Stack',
      text: 'Next.js, React, TypeScript, NestJS, PostgreSQL, MySQL, Kotlin, Jetpack Compose and Cloudflare.',
    },
    {
      icon: Rocket,
      title: 'Product & Leadership',
      text: 'Independent products taken from database architecture through to production deployment.',
    },
  ];
  return (
    <section id="about" data-home-section="about" className="scroll-mt-24">
      <div className={SECTION}>
        <HomeHead
          title="About"
          subtitle={`A full-stack developer and software architect based in ${city}, focused on building reliable systems, clean architecture, and innovative solutions.`}
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-8 lg:gap-5">
            {cards.map((c, i) => {
              const Icon = c.icon;
              return (
                <Reveal key={c.title} delay={Math.min(i * 0.05, 0.12)} className="h-full">
                  <article data-home-about-card={c.title} className={`${CARD} h-full p-5`}>
                    <span aria-hidden="true" className={ICON_TILE}>
                      <Icon className="size-4" />
                    </span>
                    <h3 className="mt-4 text-[14.5px] font-semibold text-[#1b1c1e]">{c.title}</h3>
                    <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[#4a473f]">{c.text}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
          <Reveal className="lg:col-span-4" delay={0.1}>
            <div className={`${CARD} relative h-full min-h-[210px] overflow-hidden`}>
              <Image
                src="/images/addis-skyline.webp"
                alt={`${city} skyline`}
                fill
                sizes="(min-width: 1024px) 400px, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Get in touch                                                        */
/* ------------------------------------------------------------------ */

export function HomeContact({
  email,
  phone,
  location,
  availability,
  githubUrl,
  linkedinUrl,
  telegramUrl,
  twitterUrl,
  youtubeUrl,
}: {
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  availability?: string | null;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  telegramUrl?: string | null;
  twitterUrl?: string | null;
  youtubeUrl?: string | null;
}) {
  const socials: { href: string; label: string; icon: React.ReactNode }[] = [];
  if (githubUrl) socials.push({ href: githubUrl, label: 'GitHub', icon: <GithubIcon className="size-[16px]" /> });
  if (linkedinUrl) socials.push({ href: linkedinUrl, label: 'LinkedIn', icon: <LinkedInIcon className="size-[15px]" /> });
  if (email) socials.push({ href: `mailto:${email}`, label: 'Email', icon: <Mail className="size-[16px]" /> });
  if (telegramUrl) socials.push({ href: telegramUrl, label: 'Telegram', icon: <span className="font-mono text-[12px]">tg</span> });
  if (twitterUrl) socials.push({ href: twitterUrl, label: 'X', icon: <span className="font-mono text-[12px]">X</span> });
  if (youtubeUrl) socials.push({ href: youtubeUrl, label: 'YouTube', icon: <span className="font-mono text-[12px]">yt</span> });

  return (
    <section id="contact" data-home-section="contact" className="scroll-mt-24">
      <div className={SECTION}>
        <HomeHead title="Get In Touch" subtitle="Have a project in mind? Let’s build something great together." />
        <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-7">
          <Reveal className="lg:col-span-3">
            <ul className="space-y-3.5">
              {email ? (
                <li>
                  <a href={`mailto:${email}`} className="group flex items-center gap-3 text-[13px] font-medium text-[#1b1c1e] transition-colors hover:text-[#8a6a45]">
                    <span aria-hidden="true" className={ICON_TILE}>
                      <Mail className="size-4" />
                    </span>
                    <span className="break-all">{email}</span>
                  </a>
                </li>
              ) : null}
              {location ? (
                <li className="flex items-center gap-3 text-[13px] font-medium text-[#1b1c1e]">
                  <span aria-hidden="true" className={ICON_TILE}>
                    <MapPin className="size-4" />
                  </span>
                  {location}
                </li>
              ) : null}
              {phone ? (
                <li>
                  <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="group flex items-center gap-3 text-[13px] font-medium text-[#1b1c1e] transition-colors hover:text-[#8a6a45]">
                    <span aria-hidden="true" className={ICON_TILE}>
                      <Phone className="size-4" />
                    </span>
                    {phone}
                  </a>
                </li>
              ) : null}
            </ul>
            {socials.length > 0 ? (
              <div className="mt-6 flex items-center gap-2" data-home-socials>
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                    aria-label={s.label}
                    title={s.label}
                    className="grid size-9 place-items-center rounded-full border border-[#1c1b19]/12 bg-white text-[#3a3833] transition-all hover:-translate-y-0.5 hover:border-[#a27e55] hover:text-[#8a6a45]"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            ) : null}
            {availability ? (
              <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#d9cfbd] bg-white px-3 py-1.5 text-[11.5px] font-medium text-[#4a473f]">
                <span className="size-2 rounded-full bg-[#4f8a66]" aria-hidden="true" />
                {availability}
              </p>
            ) : null}
          </Reveal>

          <Reveal className="lg:col-span-5" delay={0.06}>
            <div data-home-contact-form>
              <ContactForm tone="ivory" compact />
            </div>
          </Reveal>

          <Reveal className="lg:col-span-4 lg:self-center" delay={0.12}>
            <p className="font-hero text-[26px] font-semibold leading-[1.2] tracking-[-0.015em] text-[#1b1c1e] sm:text-[30px]">
              Let’s turn your ideas into{' '}
              <span className="relative inline-block">
                reality.
                <svg
                  viewBox="0 0 120 12"
                  className="absolute -bottom-1.5 left-0 h-2.5 w-full text-[#c9a97f]"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M2 8.5c18-5 38-6 58-4 18 1.8 36 3.4 58 1" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
