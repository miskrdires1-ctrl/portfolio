import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Briefcase,
  FolderKanban,
  Inbox,
  Mail,
  Plus,
  RefreshCw,
  Smartphone,
  Wrench,
} from 'lucide-react';
import { AdminPageHeader, AdminCard } from '@/components/admin/page-header';
import { ActionForm } from '@/components/admin/action-form';
import { syncGithubAction } from '@/app/admin/actions';
import { buttonClass } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { prisma } from '@/lib/prisma';
import { formatBytes, relativeTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [
    projects,
    published,
    featured,
    apkAssets,
    apkReleases,
    apkHidden,
    apkSize,
    certificates,
    verifiedCerts,
    experience,
    skills,
    messages,
    newMessages,
    reposCount,
    profile,
    recentMessages,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { published: true } }),
    prisma.project.count({ where: { featured: true, published: true } }),
    prisma.apkAsset.count(),
    prisma.apkRelease.count(),
    prisma.apkAsset.count({ where: { OR: [{ hidden: true }, { release: { hidden: true } }] } }),
    prisma.apkAsset.aggregate({ where: { hidden: false }, _sum: { size: true } }),
    prisma.certificate.count(),
    prisma.certificate.count({ where: { credentialUrl: { not: null } } }),
    prisma.experienceItem.count(),
    prisma.skill.count(),
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { status: 'NEW' } }),
    prisma.githubRepo.count({ where: { hidden: false } }),
    prisma.githubProfile.findUnique({ where: { id: 1 } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
  ]);

  const emailConfigured = Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL);
  const tokenConfigured = Boolean(process.env.GITHUB_TOKEN);

  const stats = [
    { label: 'Published projects', value: `${published}/${projects}`, hint: `${featured} featured`, icon: FolderKanban, href: '/admin/projects' },
    { label: 'APK assets', value: apkAssets, hint: `${apkReleases} releases · ${formatBytes(apkSize._sum.size ?? 0)}`, icon: Smartphone, href: '/admin/apks' },
    { label: 'Certificates', value: certificates, hint: `${verifiedCerts} with verification link`, icon: Award, href: '/admin/certificates' },
    { label: 'Unread messages', value: newMessages, hint: `${messages} total`, icon: Inbox, href: '/admin/messages' },
  ];

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        description="Everything on the public portfolio is managed here — no source-code edits needed. Content changes go live immediately."
        action={
          <>
            <Link href="/admin/projects/new" className={buttonClass('default', 'default')}>
              <Plus className="size-4" /> New project
            </Link>
            <Link href="/" target="_blank" className={buttonClass('secondary', 'default')}>
              View site
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group rounded-2xl border border-line bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{s.label}</span>
              <s.icon className="size-4 text-brand-600" />
            </div>
            <p className="tabular mt-2 text-[28px] font-bold leading-none tracking-[-0.02em] text-ink">{s.value}</p>
            <p className="mt-1.5 text-xs text-muted">{s.hint}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <AdminCard
            title="GitHub integration"
            description="Pulls public repositories (names, descriptions, languages, update dates) and every release + APK asset into PostgreSQL."
          >
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant={profile ? 'positive' : 'warn'}>{profile ? `Synced ${relativeTime(profile.syncedAt)}` : 'Never synced'}</Badge>
              <Badge variant="outline">{reposCount} repositories</Badge>
              {profile?.source === 'seed' ? <Badge variant="warn">Seeded from snapshot — press sync for live data</Badge> : null}
              <Badge variant={tokenConfigured ? 'positive' : 'outline'}>{tokenConfigured ? 'GITHUB_TOKEN configured' : 'No GITHUB_TOKEN (60 req/h limit)'}</Badge>
            </div>
            <div className="mt-4 rounded-xl border border-line bg-canvas/60 p-4">
              <ActionForm
                action={syncGithubAction}
                submitLabel="Sync from GitHub"
                pendingLabel="Syncing from GitHub…"
                footer={
                  <span className="text-xs leading-relaxed text-muted">
                    Fetches profile, repositories, languages, releases and the school-apks manifest. Admin flags such as hidden, pinned and notes are kept.
                  </span>
                }
              >
                <p className="flex items-center gap-2 text-sm font-medium text-ink-soft">
                  <RefreshCw className="size-4 text-brand-600" /> Refresh repositories and APK releases
                </p>
              </ActionForm>
            </div>
            {profile ? (
              <p className="mt-3 text-xs text-muted">
                Profile: <a href={profile.htmlUrl} target="_blank" rel="noreferrer" className="font-mono text-brand-700 hover:underline">{profile.login}</a> · {profile.publicRepos} public repos · {profile.followers} followers
              </p>
            ) : null}
          </AdminCard>

          <AdminCard title="Email notifications" description="Contact-form notifications are sent through Resend when configured.">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={emailConfigured ? 'positive' : 'warn'}>{emailConfigured ? 'Resend configured — emails are sent' : 'Not configured — messages are stored only'}</Badge>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {emailConfigured
                ? 'New contact messages trigger an email to CONTACT_TO_EMAIL with the visitor as reply-to. Delivery status is recorded on every message.'
                : 'Set RESEND_API_KEY and CONTACT_TO_EMAIL in the environment to enable email notifications. Until then the contact form still saves every message to the inbox on this dashboard.'}
            </p>
          </AdminCard>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <AdminCard title="Latest messages">
            {recentMessages.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">No messages yet. They will appear here when someone uses the contact form.</p>
            ) : (
              <ul className="space-y-2.5">
                {recentMessages.map((m) => (
                  <li key={m.id} className="rounded-xl border border-line bg-canvas/50 px-3.5 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-ink">{m.name}</p>
                      <Badge variant={m.status === 'NEW' ? 'brand' : 'outline'}>{m.status}</Badge>
                    </div>
                    <p className="truncate text-xs text-muted">{m.email} · {relativeTime(m.createdAt)}</p>
                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">{m.message}</p>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/admin/messages" className={buttonClass('secondary', 'sm', 'mt-4 w-full')}>
              Open inbox <ArrowRight className="size-4" />
            </Link>
          </AdminCard>

          <AdminCard title="Shortcuts">
            <ul className="space-y-2 text-sm">
              {[
                { href: '/admin/apks', icon: Smartphone, label: 'APK library & publishing', meta: `${apkHidden} hidden asset${apkHidden === 1 ? '' : 's'}` },
                { href: '/admin/certificates', icon: Award, label: 'Manage certificates', meta: `${certificates} published` },
                { href: '/admin/experience', icon: Briefcase, label: 'Work history', meta: `${experience} entries` },
                { href: '/admin/skills', icon: Wrench, label: 'Skills & categories', meta: `${skills} skills` },
                { href: '/admin/settings', icon: Mail, label: 'Site settings & password', meta: 'profile, contact, security' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-2.5 transition-colors hover:border-line-strong hover:bg-canvas/60">
                    <span className="inline-flex items-center gap-2.5 font-medium text-ink-soft">
                      <l.icon className="size-4 text-brand-600" /> {l.label}
                    </span>
                    <span className="text-xs text-muted">{l.meta}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </AdminCard>
        </div>
      </div>
    </>
  );
}
