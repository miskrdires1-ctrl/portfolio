import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Download, RefreshCw, ShieldCheck } from 'lucide-react';
import { CONTAINER, PageHero, SectionLabel } from '@/components/site/section';
import { Reveal } from '@/components/site/reveal';
import { ApkLibrary } from '@/components/site/apk-library';
import { ApkVerifier, type VerifierAsset } from '@/components/site/apk-verifier';
import { buttonClass } from '@/components/ui/button';
import { buildAppCatalog } from '@/lib/apps';
import { getProfile, getPublicApkRows } from '@/lib/queries';
import { formatBytes, formatDate, relativeTime } from '@/lib/utils';
import { ogImage } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Android — applications and APK releases',
  description: 'Android applications built and released for schools and hospitality — each with its own page, version history, APK sizes, build dates and SHA-256 checksums.',
  alternates: { canonical: '/android' },
  openGraph: { images: [ogImage], title: 'Android — applications and APK releases', url: '/android' },
};

const STEPS = [
  { n: '01', title: 'Open the application', text: 'Pick an application below for its purpose, version history and checksums, then download the build you need.' },
  { n: '02', title: 'Allow the install', text: 'The first time, Android asks for permission to install unknown apps. Confirm, install and open the app. Builds are debug-signed unless stated.' },
  { n: '03', title: 'Verify the checksum', text: 'Every build lists its SHA-256. Drop the downloaded APK into the verifier below to compare the hash on your own device.' },
];

export default async function AndroidPage() {
  const [apks, profile] = await Promise.all([getPublicApkRows(), getProfile()]);
  const catalog = buildAppCatalog(apks);
  const verifyAssets: VerifierAsset[] = apks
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
    <div className="pf-ivory min-h-[calc(100vh-72px)] lg:min-h-[calc(100vh-92px)]">
      <PageHero
        eyebrow="Android"
        title={
          <>
            Applications, not just <span className="italic text-site-accent-2">APK files.</span>
          </>
        }
        description={`${apks.length} published builds across ${catalog.length} Android applications. Each application has its own page with purpose, version history, packages and checksums — and every file comes straight from a GitHub Release.`}
      >
        <div className="flex flex-wrap gap-3">
          <a href="#apps" className={buttonClass('accent', 'lg', 'h-12 px-6 text-[14.5px]')}>
            Browse applications <ArrowRight className="size-4" />
          </a>
          <a href="#library" className={buttonClass('accentOutline', 'lg', 'h-12 px-6 text-[14.5px]')}>
            <Download className="size-4" /> All APK files
          </a>
          <a href="#verify" className={buttonClass('panel', 'lg', 'h-12 px-6 text-[14.5px]')}>
            <ShieldCheck className="size-4" /> Verify a build
          </a>
        </div>
      </PageHero>

      {apks.length === 0 ? (
        <section className={`${CONTAINER} py-14 sm:py-16`}>
          <Reveal className="rounded-2xl border border-dashed border-site-line px-6 py-14 text-center">
            <p className="text-base font-semibold text-site-ink">No APK releases are available yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-site-muted">Sign in to the admin dashboard and press “Sync from GitHub” to import releases and APK assets from the repositories.</p>
            <Link href="/admin" className={buttonClass('accent', 'default', 'mt-5')}>
              <RefreshCw className="size-4" /> Open admin dashboard
            </Link>
          </Reveal>
        </section>
      ) : (
        <>
          <section id="apps" className={`${CONTAINER} scroll-mt-24 pt-12 sm:pt-16`}>
            <Reveal className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <SectionLabel>Applications</SectionLabel>
                <h2 className="site-heading mt-4 text-[28px] leading-[1.1] text-site-ink sm:text-[36px]">Every application has its own record</h2>
              </div>
              <p className="font-mono text-xs text-site-muted">
                {catalog.length} apps · {apks.length} builds
              </p>
            </Reveal>

            <ul className="mt-8 border-t border-site-line">
              {catalog.map((app, i) => (
                <Reveal key={app.slug} as="li" delay={Math.min(i * 0.05, 0.2)} className="border-b border-site-line2">
                  <Link
                    href={`/android/${app.slug}`}
                    className="group -mx-4 grid gap-3 rounded-2xl px-4 py-6 transition-colors duration-200 hover:bg-white/70 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                  >
                    <div className="sm:col-span-4">
                      <h3 className="site-heading text-[23px] leading-[1.2] text-site-ink transition-colors group-hover:text-site-accent-2 sm:text-[26px]">{app.name}</h3>
                      <p className="mt-1.5 break-all font-mono text-[11.5px] text-site-muted">
                        {app.packages.length === 1 ? app.packages[0] : `${app.packages.length} application IDs`}
                      </p>
                    </div>
                    <p className="text-[14.5px] leading-[1.65] text-site-ink2 sm:col-span-5">{app.tagline}</p>
                    <div className="sm:col-span-3 sm:text-right">
                      <p className="font-mono text-[12px] text-site-ink2">
                        {app.builds.length} build{app.builds.length === 1 ? '' : 's'} · latest v{app.latest.versionName ?? '—'}
                      </p>
                      <p className="mt-1 text-[12px] text-site-muted">
                        {formatBytes(app.latest.size)} · {formatDate(app.latestDate, { month: 'short' })}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-site-accent transition-colors group-hover:text-site-ink">
                        Open application <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </ul>

            <Reveal className="mt-8 grid gap-6 sm:grid-cols-3" delay={0.05}>
              {STEPS.map((s) => (
                <div key={s.n} className="flex gap-4">
                  <span className="font-mono text-[11.5px] font-semibold text-site-accent">{s.n}</span>
                  <div>
                    <h3 className="text-[15px] font-semibold text-site-ink">{s.title}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.65] text-site-ink2">{s.text}</p>
                  </div>
                </div>
              ))}
            </Reveal>
          </section>

          {verifyAssets.length > 0 ? (
            <section id="verify" className={`${CONTAINER} scroll-mt-24 pt-14 sm:pt-16`}>
              <Reveal>
                <ApkVerifier assets={verifyAssets} />
              </Reveal>
            </section>
          ) : null}

          <section id="library" className="mt-14 scroll-mt-24 border-t border-site-line bg-site-bg-soft sm:mt-16">
            <div className={`${CONTAINER} py-12 sm:py-16`}>
              <Reveal className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-[62ch]">
                  <SectionLabel>Downloads</SectionLabel>
                  <h2 className="site-heading mt-4 text-[28px] leading-[1.1] text-site-ink sm:text-[34px]">All APK releases</h2>
                  <p className="mt-3.5 text-[15.5px] leading-[1.7] text-site-ink2">
                    Pulled automatically from GitHub Releases{profile?.syncedAt ? ` — last synced ${relativeTime(profile.syncedAt)}` : ''}. Release notes, build dates and package names come
                    from the release metadata and the apks.json manifest.
                  </p>
                </div>
                <Link href="/projects/school-apks" className={buttonClass('panel', 'default', 'shrink-0')}>
                  How the catalogue is built <ArrowUpRight className="size-4" />
                </Link>
              </Reveal>
              <Reveal delay={0.06}>
                <ApkLibrary assets={apks} />
              </Reveal>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
