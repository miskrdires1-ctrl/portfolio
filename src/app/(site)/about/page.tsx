import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CheckCircle2, Code2, Database, Layers, Rocket, ShieldCheck, Smartphone } from 'lucide-react';
import { PageHero, StatTile } from '@/components/site/section';
import { Reveal } from '@/components/site/reveal';
import { GithubIcon } from '@/components/site/github-icon';
import { buttonClass } from '@/components/ui/button';
import { getHomeStats, getProfile, getSkillCategories } from '@/lib/queries';
import { getSettings } from '@/lib/settings';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About',
  description: 'Background, focus areas and how I build: full-stack web systems, APIs and Android apps shipped end-to-end.',
  alternates: { canonical: '/about' },
};

const PRINCIPLES = [
  { icon: ShieldCheck, title: 'Security by construction', text: 'Hashed passwords, rotating sessions, server-side authorization on every endpoint, row-level tenant isolation and signed webhooks in the systems I build.' },
  { icon: Database, title: 'Data integrity first', text: 'Integer money arithmetic, append-only ledgers, idempotency keys and database constraints — the server is always the source of truth.' },
  { icon: Layers, title: 'One system, several surfaces', text: 'Web console for owners and managers, Android app for floor staff, guest web app from a QR code — one shared API and design language.' },
  { icon: Rocket, title: 'Shipped, not mocked', text: 'Every project here links to real repositories, real releases and real deployments. Features are described only after they work.' },
];

export default async function AboutPage() {
  const [profile, stats, categories, settings] = await Promise.all([getProfile(), getHomeStats(), getSkillCategories(), getSettings()]);
  const username = settings.github_username;
  const skillCount = categories.reduce((n, c) => n + c.skills.length, 0);

  return (
    <>
      <PageHero
        eyebrow="About Me"
        title={
          <>
            Turning Ideas Into <span className="italic text-site-accent">Powerful</span> Solutions
          </>
        }
        description={`I’m ${settings.display_name} — a ${settings.role_title.toLowerCase()} building complete systems: relational data models, APIs, responsive web consoles, Android apps and the deployment pipeline that carries them.`}
      >
        <div className="flex flex-wrap gap-3">
          <Link href="/projects" className={buttonClass('accent', 'default')}>
            See the work <ArrowRight className="size-4" />
          </Link>
          <a href={`https://github.com/${username}`} target="_blank" rel="noreferrer" className={buttonClass('panel', 'default')}>
            <GithubIcon className="size-4" /> github.com/{username}
          </a>
        </div>
      </PageHero>

      <section className="mx-auto max-w-[1240px] px-4 pt-14 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatTile label="Public repositories" value={profile?.publicRepos ?? stats.repos} hint="live from GitHub" />
          <StatTile label="Curated case studies" value={stats.projects} hint="with features & architecture" />
          <StatTile label="APK files published" value={stats.apks} hint="with checksums" />
          <StatTile label="Skills tracked" value={skillCount || '—'} hint={`${categories.length} categories`} />
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">
                <span className="h-px w-6 bg-site-accent/70" aria-hidden="true" /> What I build
              </p>
              <h2 className="site-heading mt-3 text-[26px] leading-tight text-site-ink sm:text-[32px]">Systems where operations meet software</h2>
              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-site-ink2">
                <p>
                  My work sits where operations meet software. School systems that replace paper registers and fragmented spreadsheets: QR attendance,
                  campus management, ID-card production at scale, role-governed configuration dashboards. Hospitality systems that connect the guest’s
                  phone, the waiter, the kitchen, the cashier and the owner into one flow — from QR order to verified payment to KPI dashboard.
                </p>
                <p>
                  Around those are the platforms that businesses run on: an enterprise operations and workforce SaaS, an AI document-intelligence
                  platform that turns invoices into structured, searchable records, and the Android apps that put the right slice of each system in the
                  hands of the people doing the work.
                </p>
                <p>
                  I work across the whole stack. That means schema design and access rules, API contracts and background jobs, interface states —
                  loading, empty, error, success — accessibility, responsive layouts on phone, tablet and desktop, and finally the release itself: a
                  signed APK attached to a GitHub release, or a deployment on Vercel backed by PostgreSQL.
                </p>
              </div>
            </Reveal>

            <Reveal className="mt-12">
              <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">
                <span className="h-px w-6 bg-site-accent/70" aria-hidden="true" /> How I work
              </p>
              <h2 className="site-heading mt-3 text-[26px] leading-tight text-site-ink sm:text-[32px]">Principles behind every build</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {PRINCIPLES.map((p) => (
                  <div key={p.title} className="rounded-2xl border border-site-line bg-site-panel p-5 transition-colors hover:border-site-accent/40">
                    <span className="grid size-10 place-items-center rounded-xl bg-site-accent-soft text-site-accent">
                      <p.icon className="size-5" />
                    </span>
                    <h3 className="mt-3.5 text-base font-semibold text-site-ink">{p.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-site-ink2">{p.text}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <Reveal>
              <div className="rounded-2xl border border-site-line bg-site-panel p-5 sm:p-6">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">Focus areas</h3>
                <ul className="mt-5 space-y-4">
                  {[
                    { icon: Code2, title: 'Web consoles & dashboards', text: 'Next.js App Router, TypeScript, Tailwind CSS — operational screens for owners, managers and admins.' },
                    { icon: Database, title: 'APIs & data platforms', text: 'NestJS, Prisma, PostgreSQL with row-level security, RBAC, audit trails and realtime events.' },
                    { icon: Smartphone, title: 'Android & offline-first', text: 'Kotlin, Jetpack Compose, Room, WorkManager — staff apps that keep working on a weak connection.' },
                  ].map((f) => (
                    <li key={f.title} className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border border-site-line bg-site-panel2 text-site-accent">
                        <f.icon className="size-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-site-ink">{f.title}</p>
                        <p className="mt-0.5 text-[13px] leading-relaxed text-site-muted">{f.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal>
              <div className="rounded-2xl border border-site-line bg-site-panel p-5 sm:p-6">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">On GitHub</h3>
                {profile ? (
                  <div className="mt-4 space-y-2.5 text-sm">
                    <p className="font-mono text-[15px] font-semibold text-site-accent">{profile.login}</p>
                    {profile.bio ? <p className="text-site-ink2">{profile.bio}</p> : null}
                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                      <div className="rounded-xl border border-site-line2 bg-site-panel2 px-2 py-2.5">
                        <p className="tabular text-lg font-bold text-site-ink">{profile.publicRepos}</p>
                        <p className="text-[10.5px] uppercase tracking-[0.1em] text-site-muted">Repos</p>
                      </div>
                      <div className="rounded-xl border border-site-line2 bg-site-panel2 px-2 py-2.5">
                        <p className="tabular text-lg font-bold text-site-ink">{profile.followers}</p>
                        <p className="text-[10.5px] uppercase tracking-[0.1em] text-site-muted">Followers</p>
                      </div>
                      <div className="rounded-xl border border-site-line2 bg-site-panel2 px-2 py-2.5">
                        <p className="tabular text-lg font-bold text-site-ink">{profile.following}</p>
                        <p className="text-[10.5px] uppercase tracking-[0.1em] text-site-muted">Following</p>
                      </div>
                    </div>
                    {profile.githubCreatedAt ? (
                      <p className="pt-1 text-xs text-site-muted">GitHub member since {formatDate(profile.githubCreatedAt, { month: 'long', day: false })}</p>
                    ) : null}
                    <a href={profile.htmlUrl} target="_blank" rel="noreferrer" className={buttonClass('panel', 'default', 'mt-2 w-full')}>
                      <GithubIcon className="size-4" /> Visit GitHub profile <ArrowUpRight className="size-4" />
                    </a>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-site-muted">Profile data appears after the first GitHub sync.</p>
                )}
              </div>
            </Reveal>

            <Reveal>
              <div className="rounded-2xl border border-site-accent/30 bg-site-accent-soft p-5 sm:p-6">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-accent">Currently</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-site-ink2">
                  <li className="flex items-center gap-2.5"><CheckCircle2 className="size-4 shrink-0 text-site-accent" /> {settings.availability || 'Open to new projects'}</li>
                  {settings.location ? <li className="flex items-center gap-2.5"><CheckCircle2 className="size-4 shrink-0 text-site-accent" /> Based in {settings.location}</li> : null}
                  <li className="flex items-center gap-2.5"><CheckCircle2 className="size-4 shrink-0 text-site-accent" /> Building on Next.js, NestJS, Prisma, PostgreSQL &amp; Kotlin</li>
                </ul>
                <Link href="/contact" className={buttonClass('accent', 'default', 'mt-5 w-full')}>
                  Get in touch <ArrowRight className="size-4" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
