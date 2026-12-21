import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Download, RefreshCw, ShieldCheck, Smartphone, WifiOff } from 'lucide-react';
import { PageHero, StatTile } from '@/components/site/section';
import { ApkLibrary } from '@/components/site/apk-library';
import { Reveal } from '@/components/site/reveal';
import { buttonClass } from '@/components/ui/button';
import { getApkStats, getProfile, getPublicApkRows } from '@/lib/queries';
import { formatBytes, formatDate, relativeTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Android Apps — APK library',
  description: 'Download real Android APKs — school attendance, campus management, hospitality and prototype apps with versions, file sizes, release dates and SHA-256 checksums.',
  alternates: { canonical: '/android' },
};

export default async function AndroidPage() {
  const [assets, stats, profile] = await Promise.all([getPublicApkRows(), getApkStats(), getProfile()]);
  const repos = Array.from(new Set(assets.map((a) => a.repoFullName)));
  const latestDate = stats.latestReleaseDate;

  return (
    <>
      <PageHero
        eyebrow="Android Apps"
        title="APK library — real builds, real checksums"
        description="Every file below is a GitHub release asset published from the repositories. Filter by app, package id or version, check the SHA-256, then download straight from GitHub."
      >
        <div className="flex flex-wrap gap-3">
          <a href="#library" className={buttonClass('default', 'default', 'bg-white text-navy-900 hover:bg-brand-50')}>
            <Download className="size-4" /> Browse downloads
          </a>
          <a href={`https://github.com/${(repos[0] ?? 'miskrdires1-ctrl/school-apks').split('/')[0]}?tab=repositories`} target="_blank" rel="noreferrer" className={buttonClass('outlineLight', 'default')}>
            GitHub releases
          </a>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile tone="dark" label="APK files" value={stats.files} hint={`${formatBytes(stats.totalBytes)} total`} />
          <StatTile tone="dark" label="Distinct packages" value={stats.packages} hint="Android application IDs" />
          <StatTile tone="dark" label="Release trains" value={stats.releases} hint="grouped by release" />
          <StatTile tone="dark" label="Latest release" value={latestDate ? formatDate(latestDate) : '—'} hint={latestDate ? relativeTime(latestDate) : undefined} />
        </div>
      </PageHero>

      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: Download, title: 'Download the APK', text: 'Tap “Download APK” on any build. The file is served directly from the repository’s GitHub Releases — nothing is re-hosted or modified.' },
            { icon: Smartphone, title: 'Allow the install', text: 'Android asks for permission to install unknown apps the first time. Confirm, install and open the app. Debug builds are signed with the Android debug key.' },
            { icon: ShieldCheck, title: 'Verify the checksum', text: 'Each card shows the SHA-256 recorded in the manifest. Compare it with the downloaded file if you need to be certain the build is intact.' },
          ].map((s, i) => (
            <Reveal key={s.title} delay={i * 0.05}>
              <div className="h-full rounded-2xl border border-line bg-white p-5 shadow-card">
                <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <s.icon className="size-5" />
                </span>
                <h3 className="mt-3.5 text-base font-semibold text-ink">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="library" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-12 sm:px-6">
        <div className="mb-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">Download library</p>
            <h2 className="mt-1.5 text-[24px] font-bold tracking-[-0.02em] text-ink sm:text-[28px]">All APK releases</h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
              Pulled automatically from GitHub Releases{profile?.syncedAt ? ` — last synced ${relativeTime(profile.syncedAt)}` : ''}. Release notes, build dates and
              package names come from the release metadata and the {repos.some((r) => r.endsWith('/school-apks')) ? 'apks.json manifest.' : 'repositories.'}
            </p>
          </div>
          <Link href="/projects/school-apks" className={buttonClass('secondary', 'default', 'shrink-0')}>
            About the catalog <ArrowRight className="size-4" />
          </Link>
        </div>

        {assets.length > 0 ? (
          <ApkLibrary assets={assets} />
        ) : (
          <div className="rounded-2xl border border-dashed border-line-strong bg-white/70 px-6 py-14 text-center">
            <WifiOff className="mx-auto size-8 text-faint" />
            <p className="mt-3 text-base font-semibold text-ink">No APK releases are available yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted">
              Sign in to the admin dashboard and press “Sync from GitHub” to import releases and APK assets from the repositories.
            </p>
            <Link href="/admin" className={buttonClass('default', 'default', 'mt-5')}>
              <RefreshCw className="size-4" /> Open admin dashboard
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
