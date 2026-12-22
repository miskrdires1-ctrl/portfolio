import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Download, RefreshCw, ShieldCheck, Smartphone, WifiOff } from 'lucide-react';
import { PageHero, StatTile } from '@/components/site/section';
import { ApkLibrary } from '@/components/site/apk-library';
import { ApkVerifier, type VerifierAsset } from '@/components/site/apk-verifier';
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
  const verifyAssets: VerifierAsset[] = assets
    .filter((a) => Boolean(a.sha256))
    .map((a) => ({
      id: a.id,
      appName: a.appName ?? a.name,
      fileName: a.name,
      versionName: a.versionName,
      versionCode: a.versionCode,
      packageName: a.packageName,
      sha256: a.sha256 as string,
      size: a.size,
      releaseName: a.releaseName,
      releaseUrl: a.releaseUrl,
      downloadUrl: a.downloadUrl,
    }));

  return (
    <>
      <PageHero
        eyebrow="Android Apps"
        title={
          <>
            APK library — real builds, <span className="italic text-site-accent">real checksums</span>
          </>
        }
        description="Every file below is a GitHub release asset published from the repositories. Filter by app, package id or version, check the SHA-256, then download straight from GitHub."
      >
        <div className="flex flex-wrap gap-3">
          <a href="#library" className={buttonClass('accent', 'default')}>
            <Download className="size-4" /> Browse downloads
          </a>
          <a href="#verify" className={buttonClass('panel', 'default')}>
            <ShieldCheck className="size-4" /> Verify a build
          </a>
          <a href={`https://github.com/${(repos[0] ?? 'miskrdires1-ctrl/school-apks').split('/')[0]}?tab=repositories`} target="_blank" rel="noreferrer" className={buttonClass('panel', 'default')}>
            GitHub releases
          </a>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="APK files" value={stats.files} hint={`${formatBytes(stats.totalBytes)} total`} />
          <StatTile label="Distinct packages" value={stats.packages} hint="Android application IDs" />
          <StatTile label="Release trains" value={stats.releases} hint="grouped by release" />
          <StatTile label="Latest release" value={latestDate ? formatDate(latestDate) : '—'} hint={latestDate ? relativeTime(latestDate) : undefined} />
        </div>
      </PageHero>

      <section className="mx-auto max-w-[1240px] px-4 pt-12 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: Download, title: 'Download the APK', text: 'Tap “Download APK” on any build. The file is served directly from the repository’s GitHub Releases — nothing is re-hosted or modified.' },
            { icon: Smartphone, title: 'Allow the install', text: 'Android asks for permission to install unknown apps the first time. Confirm, install and open the app. Debug builds are signed with the Android debug key.' },
            { icon: ShieldCheck, title: 'Verify the checksum', text: 'Each card shows the SHA-256 recorded in the manifest. Compare it with the downloaded file if you need to be certain the build is intact.' },
          ].map((s, i) => (
            <Reveal key={s.title} delay={i * 0.05}>
              <div className="h-full rounded-2xl border border-site-line bg-site-panel p-5 transition-colors hover:border-site-accent/40">
                <span className="grid size-10 place-items-center rounded-xl bg-site-accent-soft text-site-accent">
                  <s.icon className="size-5" />
                </span>
                <h3 className="mt-3.5 text-base font-semibold text-site-ink">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-site-ink2">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {verifyAssets.length > 0 ? (
        <section id="verify" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 pt-8 sm:px-6">
          <ApkVerifier assets={verifyAssets} />
        </section>
      ) : null}

      <section id="library" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 pt-14 sm:px-6">
        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">
              <span className="h-px w-6 bg-site-accent/70" aria-hidden="true" /> Download library
            </p>
            <h2 className="site-heading mt-3 text-[26px] leading-tight text-site-ink sm:text-[32px]">All APK releases</h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-site-ink2">
              Pulled automatically from GitHub Releases{profile?.syncedAt ? ` — last synced ${relativeTime(profile.syncedAt)}` : ''}. Release notes, build dates and
              package names come from the release metadata and the {repos.some((r) => r.endsWith('/school-apks')) ? 'apks.json manifest.' : 'repositories.'}
            </p>
          </div>
          <Link href="/projects/school-apks" className={buttonClass('panel', 'default', 'shrink-0')}>
            About the catalog <ArrowRight className="size-4" />
          </Link>
        </div>

        {assets.length > 0 ? (
          <ApkLibrary assets={assets} />
        ) : (
          <div className="rounded-2xl border border-dashed border-site-line bg-site-panel/60 px-6 py-14 text-center">
            <WifiOff className="mx-auto size-8 text-site-muted" />
            <p className="mt-3 text-base font-semibold text-site-ink">No APK releases are available yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-site-muted">
              Sign in to the admin dashboard and press “Sync from GitHub” to import releases and APK assets from the repositories.
            </p>
            <Link href="/admin" className={buttonClass('accent', 'default', 'mt-5')}>
              <RefreshCw className="size-4" /> Open admin dashboard
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
