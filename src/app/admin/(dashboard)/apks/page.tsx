import Link from 'next/link';
import { ChevronDown, ExternalLink, Package, RefreshCw, Smartphone, Trash2, UploadCloud } from 'lucide-react';
import { AdminPageHeader, AdminCard } from '@/components/admin/page-header';
import { ActionForm } from '@/components/admin/action-form';
import { ConfirmButton } from '@/components/admin/confirm-button';
import {
  createManualApkAction,
  deleteApkAssetAction,
  deleteApkReleaseAction,
  publishApkAction,
  syncGithubAction,
  updateApkAssetAction,
  updateApkReleaseAction,
} from '@/app/admin/actions';
import { buttonClass } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Label, Select, Textarea } from '@/components/ui/field';
import { prisma } from '@/lib/prisma';
import { formatBytes, formatDate, relativeTime, shortSha } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-ink-soft">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 accent-[#0a66c2]" /> {label}
    </label>
  );
}

export default async function AdminApksPage() {
  const [releases, projects, profile] = await Promise.all([
    prisma.apkRelease.findMany({
      orderBy: [{ publishedAt: 'desc' }, { tagName: 'desc' }],
      include: { assets: { orderBy: [{ pinned: 'desc' }, { name: 'asc' }] } },
    }),
    prisma.project.findMany({ orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }], select: { id: true, title: true, githubRepo: true } }),
    prisma.githubProfile.findUnique({ where: { id: 1 } }),
  ]);

  const username = profile?.login || process.env.GITHUB_USERNAME || 'miskrdires1-ctrl';
  const repoOptions = Array.from(new Set([...releases.map((r) => r.githubRepo), ...projects.map((p) => p.githubRepo).filter((r): r is string => Boolean(r))]));
  const defaultRepo = repoOptions[0] ?? `${username}/aurevia`;
  const tokenConfigured = Boolean(process.env.GITHUB_TOKEN);
  const totalAssets = releases.reduce((sum, r) => sum + r.assets.length, 0);
  const hiddenAssets = releases.reduce((sum, r) => sum + r.assets.filter((a) => a.hidden).length, 0);
  const totalSize = releases.reduce((sum, r) => sum + r.assets.reduce((s, a) => s + a.size, 0), 0);

  return (
    <>
      <AdminPageHeader
        title="APK Library"
        description="Every APK shown on the public Android Apps page. Releases are imported from your GitHub releases; publishing a new release uploads it to GitHub and re-syncs automatically."
        action={
          <Link href="/android" target="_blank" className={buttonClass('secondary', 'default')}>
            <ExternalLink className="size-4" /> View Android page
          </Link>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
        <Badge variant="brand">{releases.length} releases</Badge>
        <Badge variant="outline">{totalAssets} APK files · {formatBytes(totalSize)}</Badge>
        {hiddenAssets > 0 ? <Badge variant="warn">{hiddenAssets} hidden</Badge> : null}
        <Badge variant={tokenConfigured ? 'positive' : 'warn'}>{tokenConfigured ? 'GITHUB_TOKEN configured' : 'No GITHUB_TOKEN — publishing disabled, sync limited to 60 req/h'}</Badge>
        {profile ? <Badge variant="outline">Synced {relativeTime(profile.syncedAt)}</Badge> : null}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <AdminCard title="Sync from GitHub" description="Re-imports releases and APK assets for every repository. Your hidden, pinned, featured and notes edits are kept." className="lg:col-span-5">
          <ActionForm action={syncGithubAction} submitLabel="Sync from GitHub" pendingLabel="Syncing…" variant="secondary">
            <p className="flex items-center gap-2 text-sm font-medium text-ink-soft">
              <RefreshCw className="size-4 text-brand-600" /> Refresh releases, APKs and repository metadata
            </p>
          </ActionForm>
        </AdminCard>

        <AdminCard title="Publish APK to GitHub release" description="Upload an .apk from this dashboard — no source or GitHub UI needed." className="lg:col-span-7">
          <ActionForm action={publishApkAction} className="space-y-4" submitLabel="Publish to GitHub" pendingLabel="Uploading to GitHub…" resetOnSuccess>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pub-repo">Repository</Label>
                <Input id="pub-repo" name="repo" list="apk-repo-list" defaultValue={defaultRepo} placeholder="owner/name" required />
                <datalist id="apk-repo-list">
                  {repoOptions.map((r) => (
                    <option key={r} value={r} />
                  ))}
                </datalist>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pub-tag">Release tag</Label>
                <Input id="pub-tag" name="tag" placeholder="e.g. schoollink-v2.8.0" required />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pub-title">Release title</Label>
              <Input id="pub-title" name="title" placeholder="Shown as the release name on GitHub and in the library" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pub-notes">Release notes</Label>
              <Textarea id="pub-notes" name="notes" placeholder="What changed in this build…" className="min-h-20" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pub-apk">APK file</Label>
              <input
                id="pub-apk"
                name="apk"
                type="file"
                accept=".apk,application/vnd.android.package-archive"
                required
                className="block w-full cursor-pointer rounded-lg border border-line bg-white text-sm text-ink-soft file:mr-3 file:border-0 file:border-r file:border-line file:bg-canvas file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-ink hover:file:bg-brand-50"
              />
              <p className="text-xs leading-relaxed text-muted">
                Must be a real .apk (ZIP) up to 80 MB. Requires GITHUB_TOKEN. Note: Vercel functions limit uploads to ~4.5 MB — when hosted on Vercel, publish larger APKs with the GitHub UI and press “Sync from GitHub” instead.
              </p>
            </div>
            <Check name="prerelease" label="Mark as pre-release" />
          </ActionForm>
        </AdminCard>
      </div>

      <div className="mt-6">
        <AdminCard title="Add a manual APK entry" description="For an APK hosted somewhere other than a GitHub release (direct link). It is stored in PostgreSQL only.">
          <ActionForm action={createManualApkAction} className="space-y-3" submitLabel="Add to library" pendingLabel="Adding…" size="sm" resetOnSuccess>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-repo">Repository (owner/name)</Label>
                <Input id="man-repo" name="githubRepo" list="apk-repo-list" defaultValue={defaultRepo} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-tag">Release tag</Label>
                <Input id="man-tag" name="tagName" placeholder="v1.0.0" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-project">Linked project</Label>
                <Select id="man-project" name="projectId" defaultValue="">
                  <option value="">— none —</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-app">App name</Label>
                <Input id="man-app" name="appName" placeholder="AUREVIA Staff" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-pkg">Package name</Label>
                <Input id="man-pkg" name="packageName" placeholder="com.example.app" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-ver">Version name</Label>
                <Input id="man-ver" name="versionName" placeholder="1.1.0" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-vc">Version code</Label>
                <Input id="man-vc" name="versionCode" type="number" min={1} placeholder="11" />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="man-url">Direct download URL</Label>
                <Input id="man-url" name="downloadUrl" type="url" placeholder="https://…/app.apk" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-name">File name</Label>
                <Input id="man-name" name="assetName" placeholder="app-v1.1.0-debug.apk" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-size">Size (bytes)</Label>
                <Input id="man-size" name="size" type="number" min={1} placeholder="21829007" required />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-sha">SHA-256 (optional)</Label>
                <Input id="man-sha" name="sha256" placeholder="64 hex characters" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-built">Built date (optional)</Label>
                <Input id="man-built" name="builtAt" type="date" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-rel">Release title (optional)</Label>
                <Input id="man-rel" name="releaseName" placeholder="Defaults to the tag" />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-notes">APK notes (optional)</Label>
                <Input id="man-notes" name="notes" placeholder="Shown under the download row" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="man-relnotes">Release notes (optional)</Label>
                <Input id="man-relnotes" name="releaseNotes" />
              </div>
            </div>
          </ActionForm>
        </AdminCard>
      </div>

      <div className="mt-6 space-y-5">
        <h2 className="text-lg font-semibold tracking-[-0.015em] text-ink">Releases ({releases.length})</h2>
        {releases.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
            <Package className="mx-auto size-8 text-faint" />
            <p className="mt-3 text-sm font-medium text-ink">No APK releases yet</p>
            <p className="mt-1 text-sm text-muted">Press “Sync from GitHub” to import releases, or publish an APK above.</p>
          </div>
        ) : (
          releases.map((r) => {
            const project = projects.find((p) => p.id === r.projectId);
            return (
              <section key={r.id} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                <div className="flex flex-col gap-3 border-b border-line bg-canvas/50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-sm font-semibold text-ink">{r.tagName}</span>
                      <Badge variant={r.source === 'manual' ? 'warn' : 'brand'}>{r.source}</Badge>
                      {r.featured ? <Badge variant="brand">Featured</Badge> : null}
                      {r.prerelease ? <Badge variant="warn">Pre-release</Badge> : null}
                      {r.hidden ? <Badge variant="danger">Hidden</Badge> : null}
                    </div>
                    <p className="mt-1 truncate text-xs text-muted">
                      {r.githubRepo} · {r.name} · {r.assets.length} file{r.assets.length === 1 ? '' : 's'}
                      {r.publishedAt ? ` · ${formatDate(r.publishedAt)}` : ''}
                      {project ? ` · linked to ${project.title}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {r.htmlUrl ? (
                      <a href={r.htmlUrl} target="_blank" rel="noreferrer" className={buttonClass('secondary', 'sm')}>
                        <ExternalLink className="size-3.5" /> GitHub release
                      </a>
                    ) : null}
                    <form action={deleteApkReleaseAction.bind(null, r.id)}>
                      <ConfirmButton confirm={`Remove release ${r.tagName} and its ${r.assets.length} APK entr${r.assets.length === 1 ? 'y' : 'ies'} from this portfolio? The GitHub release itself is NOT deleted — press “Sync from GitHub” to import it again.`}>
                        <Trash2 className="size-3.5" /> Remove from library
                      </ConfirmButton>
                    </form>
                  </div>
                </div>

                <details className="group border-b border-line px-4 py-3 sm:px-5">
                  <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-brand-700 [&::-webkit-details-marker]:hidden">
                    <ChevronDown className="size-4 transition-transform group-open:rotate-180" /> Edit release &amp; visibility
                  </summary>
                  <ActionForm action={updateApkReleaseAction} className="mt-4 space-y-3" submitLabel="Save release" pendingLabel="Saving…" size="sm">
                    <input type="hidden" name="id" value={r.id} />
                    <div className="grid gap-3 sm:grid-cols-4">
                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <Label htmlFor={`rel-name-${r.id}`}>Release title</Label>
                        <Input id={`rel-name-${r.id}`} name="name" defaultValue={r.name} required />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor={`rel-proj-${r.id}`}>Linked project</Label>
                        <Select id={`rel-proj-${r.id}`} name="projectId" defaultValue={r.projectId ?? ''}>
                          <option value="">— none —</option>
                          {projects.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title}
                            </option>
                          ))}
                        </Select>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor={`rel-sort-${r.id}`}>Sort order</Label>
                        <Input id={`rel-sort-${r.id}`} name="sortOrder" type="number" defaultValue={r.sortOrder} />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={`rel-body-${r.id}`}>Release notes</Label>
                      <Textarea id={`rel-body-${r.id}`} name="body" defaultValue={r.body ?? ''} className="min-h-20" />
                    </div>
                    <div className="flex flex-wrap items-center gap-5">
                      <Check name="featured" label="Featured (home page band)" defaultChecked={r.featured} />
                      <Check name="prerelease" label="Pre-release" defaultChecked={r.prerelease} />
                      <Check name="hidden" label="Hidden from public site" defaultChecked={r.hidden} />
                    </div>
                  </ActionForm>
                </details>

                {r.assets.length === 0 ? (
                  <p className="px-5 py-5 text-sm text-muted">No APK assets in this release. Add one with “Add a manual APK entry” above.</p>
                ) : (
                  <ul className="divide-y divide-line">
                    {r.assets.map((a) => (
                      <li key={a.id} className="px-4 py-4 sm:px-5">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Smartphone className="size-4 text-brand-600" />
                              <span className="text-sm font-semibold text-ink">{a.appName || a.label || a.name}</span>
                              {a.versionName ? <Badge variant="brand">v{a.versionName}</Badge> : null}
                              {a.versionCode !== null ? <Badge variant="outline">code {a.versionCode}</Badge> : null}
                              {a.pinned ? <Badge variant="brand">Pinned</Badge> : null}
                              {a.hidden ? <Badge variant="danger">Hidden</Badge> : null}
                            </div>
                            <p className="mt-1 break-all font-mono text-[11px] text-muted">
                              {a.name} · {formatBytes(a.size)} · {a.packageName || 'package unknown'}
                              {a.builtAt ? ` · built ${formatDate(a.builtAt)}` : ''}
                              {a.downloadCount > 0 ? ` · ${a.downloadCount} downloads` : ''}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-faint">sha256 {a.sha256 ? shortSha(a.sha256) : a.digest ? shortSha(a.digest) : '—'}</p>
                            {a.notes ? <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">{a.notes}</p> : null}
                          </div>
                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <a href={a.downloadUrl} target="_blank" rel="noreferrer" className={buttonClass('secondary', 'sm')}>
                              <ExternalLink className="size-3.5" /> Download URL
                            </a>
                            <form action={deleteApkAssetAction.bind(null, a.id)}>
                              <ConfirmButton confirm={`Remove “${a.name}” from the library? The file on GitHub is NOT deleted.`}>
                                <Trash2 className="size-3.5" /> Remove
                              </ConfirmButton>
                            </form>
                          </div>
                        </div>

                        <details className="group mt-3">
                          <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-brand-700 [&::-webkit-details-marker]:hidden">
                            <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" /> Edit APK details
                          </summary>
                          <ActionForm action={updateApkAssetAction} className="mt-3 space-y-3 rounded-xl border border-line bg-canvas/40 p-3.5" submitLabel="Save APK" pendingLabel="Saving…" size="sm">
                            <input type="hidden" name="id" value={a.id} />
                            <div className="grid gap-3 sm:grid-cols-4">
                              <div className="flex flex-col gap-1.5">
                                <Label htmlFor={`as-app-${a.id}`}>App name</Label>
                                <Input id={`as-app-${a.id}`} name="appName" defaultValue={a.appName ?? a.label ?? ''} required />
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <Label htmlFor={`as-pkg-${a.id}`}>Package name</Label>
                                <Input id={`as-pkg-${a.id}`} name="packageName" defaultValue={a.packageName ?? ''} />
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <Label htmlFor={`as-ver-${a.id}`}>Version name</Label>
                                <Input id={`as-ver-${a.id}`} name="versionName" defaultValue={a.versionName ?? ''} />
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <Label htmlFor={`as-vc-${a.id}`}>Version code</Label>
                                <Input id={`as-vc-${a.id}`} name="versionCode" type="number" min={1} defaultValue={a.versionCode ?? ''} />
                              </div>
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <Label htmlFor={`as-url-${a.id}`}>Download URL</Label>
                              <Input id={`as-url-${a.id}`} name="downloadUrl" type="url" defaultValue={a.downloadUrl} required />
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <Label htmlFor={`as-notes-${a.id}`}>Notes shown on the public APK card</Label>
                              <Textarea id={`as-notes-${a.id}`} name="notes" defaultValue={a.notes ?? ''} className="min-h-16" />
                            </div>
                            <div className="flex flex-wrap items-center gap-5">
                              <Check name="pinned" label="Pinned (show first)" defaultChecked={a.pinned} />
                              <Check name="hidden" label="Hidden from public site" defaultChecked={a.hidden} />
                            </div>
                          </ActionForm>
                        </details>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })
        )}
      </div>
    </>
  );
}
