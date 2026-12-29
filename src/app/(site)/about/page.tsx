import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CARD, CARD_HOVER, CONTAINER, PageHero, SectionLabel } from '@/components/site/section';
import { Reveal } from '@/components/site/reveal';
import { GithubIcon } from '@/components/site/github-icon';
import { buttonClass } from '@/components/ui/button';
import { getHomeStats, getProfile } from '@/lib/queries';
import { getSettings } from '@/lib/settings';
import { formatDate } from '@/lib/utils';
import { ogImage } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About — how I build',
  description: 'Background, focus areas and the principles behind the systems I build: full-stack web platforms, APIs and Android apps shipped end to end.',
  alternates: { canonical: '/about' },
  openGraph: { images: [ogImage], title: 'About — how I build', url: '/about' },
};

const PRINCIPLES = [
  { title: 'Security by construction', text: 'Hashed passwords, rotating sessions, server-side authorization on every endpoint, row-level tenant isolation and signed webhooks in the systems I build.' },
  { title: 'Data integrity first', text: 'Integer money arithmetic, append-only ledgers, idempotency keys and database constraints — the server is always the source of truth.' },
  { title: 'One system, several surfaces', text: 'Web console for owners and managers, Android app for floor staff, guest web app from a QR code — one shared API and design language.' },
  { title: 'Shipped, not mocked', text: 'Every project here links to real repositories, real releases and real deployments. Features are described only after they work.' },
];

const FOCUS = [
  { title: 'Web consoles & dashboards', text: 'Next.js App Router, TypeScript, Tailwind CSS — operational screens for owners, managers and admins.' },
  { title: 'APIs & data platforms', text: 'NestJS, Prisma, PostgreSQL with row-level security, RBAC, audit trails and realtime events.' },
  { title: 'Android & offline-first', text: 'Kotlin, Jetpack Compose, Room, WorkManager — staff apps that keep working on a weak connection.' },
];

export default async function AboutPage() {
  const [profile, stats, settings] = await Promise.all([getProfile(), getHomeStats(), getSettings()]);
  const username = settings.github_username;

  return (
    <div className="pf-ivory min-h-[calc(100vh-72px)] lg:min-h-[calc(100vh-92px)]">
      <PageHero
        eyebrow="About"
        title={
          <>
            I build the whole system, <span className="italic text-site-accent-2">not just the screen.</span>
          </>
        }
        description={`I’m ${settings.display_name} — a ${settings.role_title.toLowerCase()} building complete systems: relational data models, APIs, responsive web consoles, Android apps and the deployment pipeline that carries them.`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/projects" className={buttonClass('accent', 'lg', 'h-12 px-6 text-[14.5px]')}>
            See the work <ArrowRight className="size-4" />
          </Link>
          <Link href="/contact" className={buttonClass('accentOutline', 'lg', 'h-12 px-6 text-[14.5px]')}>
            Contact me
          </Link>
          <a href={`https://github.com/${username}`} target="_blank" rel="noreferrer" className={buttonClass('panel', 'lg', 'h-12 px-6 text-[14.5px]')}>
            <GithubIcon className="size-4" /> github.com/{username}
          </a>
        </div>
      </PageHero>

      <section className={`${CONTAINER} pb-16 pt-12 sm:pb-20 sm:pt-16`}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-14 lg:col-span-7">
            <Reveal>
              <SectionLabel>What I build</SectionLabel>
              <h2 className="site-heading mt-4 text-[28px] leading-[1.1] text-site-ink sm:text-[34px]">Systems where operations meet software</h2>
              <div className="site-prose mt-5 max-w-[66ch] text-[16px]">
                <p>
                  My work sits where operations meet software. School systems that replace paper registers and fragmented spreadsheets: QR attendance, campus
                  management, ID-card production at scale, role-governed configuration dashboards. Hospitality systems that connect the guest’s phone, the waiter,
                  the kitchen, the cashier and the owner into one flow — from QR order to verified payment to KPI dashboard.
                </p>
                <p>
                  Around those are the platforms that businesses run on: an enterprise operations and workforce SaaS, an AI document-intelligence platform that turns
                  invoices into structured, searchable records, and the Android apps that put the right slice of each system in the hands of the people doing the
                  work.
                </p>
                <p>
                  I work across the whole stack. That means schema design and access rules, API contracts and background jobs, interface states — loading, empty,
                  error, success — accessibility, responsive layouts on phone, tablet and desktop, and finally the release itself: a signed APK attached to a GitHub
                  release, or a deployment on Vercel backed by PostgreSQL.
                </p>
              </div>
            </Reveal>

            <div>
              <Reveal>
                <SectionLabel>How I work</SectionLabel>
                <h2 className="site-heading mt-4 text-[28px] leading-[1.1] text-site-ink sm:text-[34px]">Principles behind every build</h2>
              </Reveal>
              <ol className="mt-6 border-t border-site-line">
                {PRINCIPLES.map((p, i) => (
                  <Reveal key={p.title} as="li" delay={Math.min(i * 0.05, 0.15)} className="flex items-start gap-5 border-b border-site-line2 py-5">
                    <span className="mt-1 w-6 shrink-0 font-mono text-[11.5px] text-site-accent">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3 className="text-[16px] font-semibold text-site-ink">{p.title}</h3>
                      <p className="mt-1.5 max-w-[62ch] text-[14.5px] leading-[1.65] text-site-ink2">{p.text}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </div>

            <Reveal>
              <SectionLabel>Focus areas</SectionLabel>
              <h2 className="site-heading mt-4 text-[28px] leading-[1.1] text-site-ink sm:text-[34px]">Where the work concentrates</h2>
              <dl className="mt-6 grid gap-4 sm:grid-cols-3">
                {FOCUS.map((f, i) => (
                  <Reveal key={f.title} delay={Math.min(i * 0.06, 0.12)} className={`${CARD} ${CARD_HOVER} p-4`}>
                    <dt className="text-[15px] font-semibold text-site-ink">{f.title}</dt>
                    <dd className="mt-1.5 text-[13.5px] leading-[1.65] text-site-ink2">{f.text}</dd>
                  </Reveal>
                ))}
              </dl>
              <p className="mt-6 text-sm text-site-muted">
                The technology stack and the projects that demonstrate each item are listed on the{' '}
                <Link href="/skills" className="font-medium text-site-accent underline decoration-site-accent/40 underline-offset-4 hover:text-site-ink">
                  skills page
                </Link>
                .
              </p>
            </Reveal>
          </div>

          <aside className="space-y-6 self-start lg:sticky lg:top-28 lg:col-span-4 lg:col-start-9">
            <Reveal>
              <div className={`${CARD} p-5 sm:p-6`}>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">At a glance</h2>
                <dl className="mt-4 divide-y divide-site-line2 text-sm">
                  <div className="flex items-baseline justify-between gap-3 py-3">
                    <dt className="text-site-muted">Role</dt>
                    <dd className="text-right font-medium text-site-ink">{settings.role_title}</dd>
                  </div>
                  {settings.location ? (
                    <div className="flex items-baseline justify-between gap-3 py-3">
                      <dt className="text-site-muted">Based in</dt>
                      <dd className="text-right font-medium text-site-ink">{settings.location}</dd>
                    </div>
                  ) : null}
                  {settings.availability ? (
                    <div className="flex items-baseline justify-between gap-3 py-3">
                      <dt className="text-site-muted">Availability</dt>
                      <dd className="text-right font-medium text-site-ink">{settings.availability}</dd>
                    </div>
                  ) : null}
                  <div className="flex items-baseline justify-between gap-3 py-3">
                    <dt className="text-site-muted">Public repositories</dt>
                    <dd className="tabular text-right font-medium text-site-ink">{profile?.publicRepos ?? stats.repos}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-3">
                    <dt className="text-site-muted">Case studies</dt>
                    <dd className="tabular text-right font-medium text-site-ink">{stats.projects}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-3">
                    <dt className="text-site-muted">Android builds published</dt>
                    <dd className="tabular text-right font-medium text-site-ink">{stats.apks}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-[11.5px] leading-relaxed text-site-muted">Repository count comes from the GitHub sync; the rest are counted from this site’s own records.</p>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <div className={`${CARD} p-5 sm:p-6`}>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">On GitHub</h2>
                {profile ? (
                  <div className="mt-4 space-y-2.5 text-sm">
                    <p className="font-mono text-[15px] font-semibold text-site-accent">{profile.login}</p>
                    {profile.bio ? <p className="text-[14px] leading-relaxed text-site-ink2">{profile.bio}</p> : null}
                    <p className="text-xs text-site-muted">
                      {profile.followers} followers · {profile.following} following
                      {profile.githubCreatedAt ? ` · member since ${formatDate(profile.githubCreatedAt, { month: 'long', day: false })}` : ''}
                    </p>
                    <a href={profile.htmlUrl} target="_blank" rel="noreferrer" className={buttonClass('panel', 'default', 'mt-2 w-full')}>
                      <GithubIcon className="size-4" /> Visit GitHub profile <ArrowUpRight className="size-4" />
                    </a>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-site-muted">Profile data appears after the first GitHub sync.</p>
                )}
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div className={`${CARD} p-5 sm:p-6`}>
                <h2 className="site-heading text-[22px] leading-snug text-site-ink">Have a project in mind?</h2>
                <p className="mt-2 text-[14px] leading-relaxed text-site-ink2">Describe the system, the users and the deadline — I’ll tell you honestly whether I can build it.</p>
                <Link href="/contact" className={buttonClass('accent', 'default', 'mt-4 w-full')}>
                  Contact me <ArrowRight className="size-4" />
                </Link>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>
    </div>
  );
}
