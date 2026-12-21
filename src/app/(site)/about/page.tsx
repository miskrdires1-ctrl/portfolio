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
        eyebrow="About"
        title="Builder of school, hospitality and business software"
        description="I’m miskrdires1-ctrl — I design and build complete systems: relational data models, APIs, responsive web consoles, Android apps and the deployment pipeline that carries them."
      >
        <div className="flex flex-wrap gap-3">
          <Link href="/projects" className={buttonClass('default', 'default', 'bg-white text-navy-900 hover:bg-brand-50')}>
            See the work <ArrowRight className="size-4" />
          </Link>
          <a href={`https://github.com/${username}`} target="_blank" rel="noreferrer" className={buttonClass('outlineLight', 'default')}>
            <GithubIcon className="size-4" /> github.com/{username}
          </a>
        </div>
      </PageHero>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <StatTile label="Public repositories" value={profile?.publicRepos ?? stats.repos} hint="live from GitHub" />
          <StatTile label="Curated case studies" value={stats.projects} hint="with features & architecture" />
          <StatTile label="APK files published" value={stats.apks} hint="with checksums" />
          <StatTile label="Skills tracked" value={skillCount || '—'} hint={`${categories.length} categories`} />
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <h2 className="text-[24px] font-bold tracking-[-0.02em] text-ink sm:text-[28px]">What I build</h2>
              <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-ink-soft">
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

            <Reveal className="mt-10">
              <h2 className="text-[24px] font-bold tracking-[-0.02em] text-ink sm:text-[28px]">How I work</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {PRINCIPLES.map((p) => (
                  <div key={p.title} className="rounded-2xl border border-line bg-white p-5 shadow-card">
                    <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                      <p.icon className="size-5" />
                    </span>
                    <h3 className="mt-3.5 text-base font-semibold text-ink">{p.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.text}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <Reveal>
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
                <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Focus areas</h3>
                <ul className="mt-4 space-y-3.5">
                  {[
                    { icon: Code2, title: 'Web consoles & dashboards', text: 'Next.js App Router, TypeScript, Tailwind CSS — operational screens for owners, managers and admins.' },
                    { icon: Database, title: 'APIs & data platforms', text: 'NestJS, Prisma, PostgreSQL with row-level security, RBAC, audit trails and realtime events.' },
                    { icon: Smartphone, title: 'Android & offline-first', text: 'Kotlin, Jetpack Compose, Room, WorkManager — staff apps that keep working on a weak connection.' },
                  ].map((f) => (
                    <li key={f.title} className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-navy-900 text-white">
                        <f.icon className="size-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink">{f.title}</p>
                        <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{f.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal>
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
                <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">On GitHub</h3>
                {profile ? (
                  <div className="mt-4 space-y-2.5 text-sm">
                    <p className="font-mono text-[15px] font-semibold text-ink">{profile.login}</p>
                    {profile.bio ? <p className="text-muted">{profile.bio}</p> : null}
                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                      <div className="rounded-xl border border-line bg-canvas/70 px-2 py-2.5">
                        <p className="tabular text-lg font-bold text-ink">{profile.publicRepos}</p>
                        <p className="text-[11px] uppercase tracking-[0.08em] text-muted">Repos</p>
                      </div>
                      <div className="rounded-xl border border-line bg-canvas/70 px-2 py-2.5">
                        <p className="tabular text-lg font-bold text-ink">{profile.followers}</p>
                        <p className="text-[11px] uppercase tracking-[0.08em] text-muted">Followers</p>
                      </div>
                      <div className="rounded-xl border border-line bg-canvas/70 px-2 py-2.5">
                        <p className="tabular text-lg font-bold text-ink">{profile.following}</p>
                        <p className="text-[11px] uppercase tracking-[0.08em] text-muted">Following</p>
                      </div>
                    </div>
                    {profile.githubCreatedAt ? (
                      <p className="pt-1 text-xs text-muted">GitHub member since {formatDate(profile.githubCreatedAt, { month: 'long', day: false })}</p>
                    ) : null}
                    <a href={profile.htmlUrl} target="_blank" rel="noreferrer" className={buttonClass('secondary', 'default', 'mt-2 w-full')}>
                      <GithubIcon className="size-4" /> Visit GitHub profile <ArrowUpRight className="size-4" />
                    </a>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-muted">Profile data appears after the first GitHub sync.</p>
                )}
              </div>
            </Reveal>

            <Reveal>
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
                <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">Currently</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
                  <li className="flex items-center gap-2.5"><CheckCircle2 className="size-4 text-positive-500" /> {settings.availability || 'Open to new projects'}</li>
                  {settings.location ? <li className="flex items-center gap-2.5"><CheckCircle2 className="size-4 text-positive-500" /> Based in {settings.location}</li> : null}
                  <li className="flex items-center gap-2.5"><CheckCircle2 className="size-4 text-positive-500" /> Building on Next.js, NestJS, Prisma, PostgreSQL &amp; Kotlin</li>
                </ul>
                <Link href="/contact" className={buttonClass('default', 'default', 'mt-5 w-full')}>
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
