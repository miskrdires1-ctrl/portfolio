import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import { CopyButton } from '@/components/site/copy-button';
import { buttonClass } from '@/components/ui/button';
import { buildAppCatalog, getAppBySlug } from '@/lib/apps';
import { getPublicApkRows } from '@/lib/queries';
import { absoluteUrl, ogImage } from '@/lib/site';
import { formatBytes, formatDate, shortSha } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const app = getAppBySlug(await getPublicApkRows(), slug);
  if (!app) return { title: 'Application not found' };
  return {
    title: `${app.name} — Android application`,
    description: app.tagline,
    alternates: { canonical: `/android/${app.slug}` },
    openGraph: { images: [ogImage], title: `${app.name} — Android application`, description: app.tagline, url: absoluteUrl(`/android/${app.slug}`) },
  };
}

function compatibilityOf(notes: (string | null)[]): string | null {
  for (const n of notes) {
    const m = n ? /Android\s+\d+(?:\.\d+)?\+/i.exec(n) : null;
    if (m) return m[0];
  }
  return null;
}

export default async function AndroidAppPage({ params }: Props) {
  const { slug } = await params;
  const apks = await getPublicApkRows();
  const app = getAppBySlug(apks, slug);
  if (!app) notFound();

  const others = buildAppCatalog(apks).filter((a) => a.slug !== app.slug);
  const latest = app.latest;
  const latestLabel = latest.versionName ? `v${latest.versionName}` : latest.appName ?? latest.name;
  const compat = compatibilityOf(app.builds.map((b) => b.notes));
  const latestReleaseUrl = latest.releaseUrl;
  const releaseNotes = latest.releaseNotes?.trim() || null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: app.name,
    description: app.tagline,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Android',
    softwareVersion: latest.versionName ?? undefined,
    fileSize: formatBytes(latest.size),
    downloadUrl: latest.downloadUrl,
    url: absoluteUrl(`/android/${app.slug}`),
    author: { '@type': 'Person', name: 'Miskr Dires', url: absoluteUrl('/') },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="relative overflow-hidden border-b border-site-line">
        <div className="site-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1240px] px-4 pb-10 pt-8 sm:px-6 sm:pb-12 sm:pt-10">
          <nav aria-label="Breadcrumb">
            <Link href="/android" className="inline-flex items-center gap-2 text-[13px] font-medium text-site-ink2 transition-colors hover:text-site-ink">
              <ArrowLeft className="size-3.5" aria-hidden="true" /> All Android applications
            </Link>
          </nav>

          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-medium uppercase tracking-[0.2em] text-site-accent">
                Android application
                <span className="text-site-muted" aria-hidden="true">/</span>
                <span className="break-all font-mono text-[11.5px] normal-case tracking-normal text-site-ink2">
                  {app.packages.length <= 2 ? app.packages.join(' · ') : `${app.packages.length} application IDs`}
                </span>
              </p>
              <h1 className="hero-serif mt-5 max-w-[20ch] text-[40px] leading-[1.03] text-site-ink sm:text-[58px] lg:text-[66px]">{app.name}</h1>
              <p className="mt-4 max-w-[54ch] text-[18px] leading-[1.5] text-site-accent-2 sm:text-[21px]">{app.tagline}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href={latest.downloadUrl} target="_blank" rel="noreferrer" download className={buttonClass('accent', 'lg', 'h-12 px-6 text-[14.5px]')}>
                  <Download className="size-4" /> Download latest APK — {latestLabel} ({formatBytes(latest.size)})
                </a>
                <a href="#builds" className={buttonClass('accentOutline', 'lg', 'h-12 px-6 text-[14.5px]')}>
                  Version history ({app.builds.length})
                </a>
                {app.projectSlug ? (
                  <Link href={`/projects/${app.projectSlug}`} className={buttonClass('panel', 'lg', 'h-12 px-6 text-[14.5px]')}>
                    Case study <ArrowRight className="size-4" />
                  </Link>
                ) : null}
              </div>
              <p className="mt-4 text-[13px] text-site-muted">
                Direct GitHub release download · SHA-256 published for every build · Debug-signed unless noted
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Facts strip */}
      <div className="border-b border-site-line">
        <dl className="mx-auto grid max-w-[1240px] grid-cols-2 gap-px bg-site-line sm:grid-cols-4">
          <div className="bg-site-bg px-4 py-5 sm:px-6">
            <dt className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-muted">Latest version</dt>
            <dd className="mt-1.5 text-[15px] font-semibold text-site-ink">
              {latestLabel}
              {latest.versionCode != null ? <span className="ml-2 font-mono text-[12px] font-normal text-site-muted">code {latest.versionCode}</span> : null}
            </dd>
          </div>
          <div className="bg-site-bg px-4 py-5 sm:px-6">
            <dt className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-muted">Latest build</dt>
            <dd className="mt-1.5 text-[15px] font-semibold text-site-ink">
              {latest.builtAt ? formatDate(latest.builtAt) : latest.publishedAt ? `Published ${formatDate(latest.publishedAt, { day: false })}` : 'Not recorded'}
            </dd>
          </div>
          <div className="bg-site-bg px-4 py-5 sm:px-6">
            <dt className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-muted">APK size</dt>
            <dd className="tabular mt-1.5 text-[15px] font-semibold text-site-ink">{formatBytes(latest.size)}</dd>
          </div>
          <div className="bg-site-bg px-4 py-5 sm:px-6">
            <dt className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-muted">Compatibility</dt>
            <dd className="mt-1.5 text-[15px] font-semibold text-site-ink">{compat ?? <span className="font-normal text-site-ink2">Not stated in release metadata</span>}</dd>
          </div>
        </dl>
      </div>

      <div className="mx-auto max-w-[1240px] px-4 pt-14 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-16 lg:col-span-8">
            <section aria-labelledby="purpose">
              <h2 id="purpose" className="site-heading text-[28px] leading-[1.12] text-site-ink sm:text-[34px]">
                Purpose
              </h2>
              <div className="site-prose mt-5 max-w-[68ch] text-[16px]">
                {app.description.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <h3 className="mt-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">Technologies</h3>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[12.5px] text-site-ink2">
                {app.tech.map((t, i) => (
                  <li key={t}>
                    {i > 0 ? <span className="mr-4 text-site-muted/50" aria-hidden="true">·</span> : null}
                    {t}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="builds-title" id="builds" className="scroll-mt-24">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h2 id="builds-title" className="site-heading text-[28px] leading-[1.12] text-site-ink sm:text-[34px]">
                    Version history
                  </h2>
                  <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-site-ink2">
                    Every published build, newest first, with version code, file size, build date, package and SHA-256. Downloads open the asset on GitHub Releases.
                  </p>
                </div>
              </div>

              <ul className="mt-7 border-t border-site-line">
                {app.builds.map((b) => (
                  <li key={b.id} className="border-b border-site-line2 py-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <span className="site-heading text-[20px] leading-none text-site-ink">{b.versionName ? `v${b.versionName}` : b.name}</span>
                          {b.versionCode != null ? <span className="font-mono text-[11.5px] text-site-muted">versionCode {b.versionCode}</span> : null}
                          {b.pinned ? (
                            <span className="rounded-full border border-site-accent/35 bg-site-accent-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-site-accent">Pinned</span>
                          ) : null}
                          {b.appName && b.appName !== app.name ? <span className="text-[12.5px] text-site-ink2">{b.appName}</span> : null}
                        </div>
                        <p className="mt-1.5 break-all font-mono text-[11.5px] text-site-muted">
                          {b.packageName ?? 'package not recorded'} · {b.name}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-site-muted">
                          <span>{b.builtAt ? `Built ${formatDate(b.builtAt)}` : b.publishedAt ? `Published ${formatDate(b.publishedAt)}` : 'Build date not recorded'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular font-semibold text-site-ink2">{formatBytes(b.size)}</span>
                          {b.sha256 ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1.5" title={b.sha256}>
                                <span className="font-mono">SHA-256 {shortSha(b.sha256)}</span>
                                <CopyButton value={b.sha256} label="Copy hash" className="h-6" />
                              </span>
                            </>
                          ) : null}
                        </div>
                        {b.notes ? <p className="mt-2 max-w-[66ch] text-[13px] leading-relaxed text-site-ink2">{b.notes}</p> : null}
                      </div>
                      <a
                        href={b.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className={buttonClass('panel', 'default', 'shrink-0')}
                        aria-label={`Download ${app.name} ${b.versionName ? `version ${b.versionName}` : b.name} (${formatBytes(b.size)})`}
                      >
                        <Download className="size-4" /> Download APK
                      </a>
                    </div>
                  </li>
                ))}
              </ul>

              {releaseNotes ? (
                <details className="mt-6 rounded-lg border border-site-line bg-site-panel">
                  <summary className="cursor-pointer select-none px-5 py-4 text-[14px] font-semibold text-site-ink">
                    Release notes — {latest.releaseName}
                    {latestReleaseUrl ? <span className="ml-2 font-mono text-[11.5px] font-normal text-site-muted">{latest.tagName}</span> : null}
                  </summary>
                  <div className="border-t border-site-line2 px-5 py-4">
                    <div className="whitespace-pre-wrap text-[13.5px] leading-[1.7] text-site-ink2">{releaseNotes}</div>
                    {latestReleaseUrl ? (
                      <a href={latestReleaseUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-site-accent hover:text-site-ink">
                        Open release on GitHub <ArrowUpRight className="size-3.5" />
                      </a>
                    ) : null}
                  </div>
                </details>
              ) : null}
            </section>
          </div>

          <aside className="space-y-10 lg:col-span-4">
            <div className="glass-panel rounded-lg p-5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">Download</h2>
              <div className="mt-4 grid gap-2">
                <a href={latest.downloadUrl} target="_blank" rel="noreferrer" download className={buttonClass('accent', 'default', 'w-full')}>
                  <Download className="size-4" /> Latest APK — {latestLabel}
                </a>
                <a href="#builds" className={buttonClass('panel', 'default', 'w-full')}>
                  All {app.builds.length} builds
                </a>
                <a href={app.repoUrl} target="_blank" rel="noreferrer" className={buttonClass('panelGhost', 'default', 'w-full')}>
                  Releases on GitHub <ArrowUpRight className="size-4" />
                </a>
              </div>
              <p className="mt-4 text-[12.5px] leading-relaxed text-site-muted">
                Android may ask you to allow installs from your browser the first time. Compare the SHA-256 on this page, or drop the APK into the{' '}
                <Link href="/android#verify" className="font-medium text-site-accent underline decoration-site-accent/40 underline-offset-4 hover:text-site-ink">
                  build verifier
                </Link>
                .
              </p>
            </div>

            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">Application IDs</h2>
              <ul className="mt-4 border-t border-site-line">
                {app.packages.map((p) => (
                  <li key={p} className="flex items-center justify-between gap-2 border-b border-site-line2 py-2.5 font-mono text-[12px] text-site-ink2">
                    <span className="break-all">{p}</span>
                    <CopyButton value={p} label="Copy" className="h-6 shrink-0" />
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">Versions published</h2>
              <p className="mt-3 font-mono text-[12.5px] leading-[1.8] text-site-ink2">
                {app.versions.length > 0 ? app.versions.map((v) => `v${v}`).join(' · ') : '—'}
              </p>
              <p className="mt-2 text-[12.5px] text-site-muted">
                {app.builds.length} build{app.builds.length === 1 ? '' : 's'} · {formatBytes(app.totalBytes)} total
              </p>
            </div>

            {app.projectSlug ? (
              <div className="border-t border-site-line pt-6">
                <h2 className="site-heading text-[22px] leading-snug text-site-ink">How this application is built</h2>
                <p className="mt-2 text-[14px] leading-relaxed text-site-ink2">Read the case study behind this release line for architecture, checksums and release process.</p>
                <Link href={`/projects/${app.projectSlug}`} className={buttonClass('panel', 'default', 'mt-4 w-full')}>
                  Open case study <ArrowRight className="size-4" />
                </Link>
              </div>
            ) : null}
          </aside>
        </div>

        {others.length > 0 ? (
          <section className="mt-20 border-t border-site-line py-10" aria-labelledby="other-apps">
            <h2 id="other-apps" className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">
              Other applications
            </h2>
            <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {others.map((o) => (
                <li key={o.slug} className="border-b border-site-line2">
                  <Link href={`/android/${o.slug}`} className="group flex items-baseline justify-between gap-4 py-4">
                    <span>
                      <span className="site-heading text-[19px] text-site-ink transition-colors group-hover:text-site-accent-2">{o.name}</span>
                      <span className="mt-0.5 block text-[13px] text-site-muted">{o.builds.length} builds · latest v{o.latest.versionName ?? '—'}</span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-site-muted transition-transform group-hover:translate-x-0.5 group-hover:text-site-accent" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  );
}
