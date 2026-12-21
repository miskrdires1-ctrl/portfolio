import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowDown, ArrowLeft, ArrowUp, CheckCircle2, ExternalLink, ImagePlus, Trash2 } from 'lucide-react';
import { AdminPageHeader, AdminCard } from '@/components/admin/page-header';
import { ActionForm } from '@/components/admin/action-form';
import { ConfirmButton } from '@/components/admin/confirm-button';
import { ImageUploadField } from '@/components/admin/image-upload-field';
import { ProjectForm } from '@/components/admin/project-form';
import {
  deleteProjectAction,
  deleteScreenshotAction,
  moveScreenshotAction,
  updateScreenshotCaptionAction,
  uploadScreenshotAction,
} from '@/app/admin/actions';
import { buttonClass } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { id } = await params;
  const { created } = await searchParams;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      screenshots: {
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        include: { media: { select: { id: true, filename: true, size: true } } },
      },
      apkReleases: { select: { id: true, tagName: true, _count: { select: { assets: true } } } },
    },
  });
  if (!project) notFound();

  return (
    <>
      <AdminPageHeader
        title={project.title}
        description={`Public URL: /projects/${project.slug}`}
        back={
          <Link href="/admin/projects" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
            <ArrowLeft className="size-4" /> Back to projects
          </Link>
        }
        action={
          <>
            {project.published ? (
              <Link href={`/projects/${project.slug}`} target="_blank" className={buttonClass('secondary', 'default')}>
                <ExternalLink className="size-4" /> View public page
              </Link>
            ) : null}
            <form action={deleteProjectAction.bind(null, project.id)}>
              <ConfirmButton variant="dangerSoft" size="default" confirm={`Delete “${project.title}”? Its screenshots are removed and its APK releases are unlinked. GitHub is not touched.`}>
                <Trash2 className="size-4" /> Delete project
              </ConfirmButton>
            </form>
          </>
        }
      />

      {created === '1' ? (
        <div role="status" className="mb-5 flex items-start gap-2.5 rounded-xl border border-positive-500/25 bg-positive-50 px-3.5 py-3 text-sm text-positive-700">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>Project created. It is {project.published ? 'now live on the public site' : 'saved as a draft (not published yet)'}. Add screenshots below.</span>
        </div>
      ) : null}

      <div className="space-y-6">
        <AdminCard title="Case study details">
          <ProjectForm
            project={{
              id: project.id,
              title: project.title,
              slug: project.slug,
              tagline: project.tagline,
              summary: project.summary,
              description: project.description,
              role: project.role,
              category: project.category,
              status: project.status,
              year: project.year,
              featured: project.featured,
              published: project.published,
              sortOrder: project.sortOrder,
              repoUrl: project.repoUrl,
              liveUrl: project.liveUrl,
              liveLabel: project.liveLabel,
              liveNote: project.liveNote,
              githubRepo: project.githubRepo,
              techStack: project.techStack,
              features: project.features,
              architecture: project.architecture,
            }}
          />
        </AdminCard>

        <AdminCard title={`Screenshots (${project.screenshots.length})`} description="Upload real screenshots of the app. The first screenshot becomes the project cover on cards.">
          {project.screenshots.length === 0 ? (
            <p className="mb-5 rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
              No screenshots yet. The public page shows a generated cover and an honest note until you add one.
            </p>
          ) : (
            <ul className="mb-6 space-y-3">
              {project.screenshots.map((shot, index) => {
                const src = shot.mediaId ? `/api/media/${shot.mediaId}` : shot.externalUrl ?? '';
                return (
                  <li key={shot.id} className="rounded-xl border border-line bg-canvas/40 p-3">
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-lg border border-line bg-navy-950 sm:w-56">
                        {src ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={src} alt={shot.caption || `Screenshot ${index + 1}`} className="h-full w-full object-cover" />
                        ) : null}
                        <span className="absolute left-2 top-2 rounded-md bg-navy-950/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">#{index + 1}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <ActionForm action={updateScreenshotCaptionAction} submitLabel="Save caption" pendingLabel="Saving…" size="sm" variant="secondary">
                          <input type="hidden" name="id" value={shot.id} />
                          <input type="hidden" name="projectId" value={project.id} />
                          <Input name="caption" defaultValue={shot.caption} placeholder="Caption, e.g. Cashier bills screen" maxLength={200} aria-label="Screenshot caption" />
                        </ActionForm>
                        <p className="mt-2 truncate text-xs text-muted">
                          {shot.media ? `${shot.media.filename} · stored in PostgreSQL` : shot.externalUrl ? `External: ${shot.externalUrl}` : 'Missing image'}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <form action={moveScreenshotAction.bind(null, shot.id, project.id, 'up')}>
                            <button type="submit" disabled={index === 0} className={buttonClass('secondary', 'sm', 'disabled:opacity-40')} aria-label="Move screenshot up">
                              <ArrowUp className="size-3.5" /> Up
                            </button>
                          </form>
                          <form action={moveScreenshotAction.bind(null, shot.id, project.id, 'down')}>
                            <button type="submit" disabled={index === project.screenshots.length - 1} className={buttonClass('secondary', 'sm', 'disabled:opacity-40')} aria-label="Move screenshot down">
                              <ArrowDown className="size-3.5" /> Down
                            </button>
                          </form>
                          <form action={deleteScreenshotAction.bind(null, shot.id, project.id)}>
                            <ConfirmButton confirm="Delete this screenshot? The stored image file is removed too.">
                              <Trash2 className="size-3.5" /> Delete
                            </ConfirmButton>
                          </form>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="rounded-xl border border-line bg-canvas/40 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <ImagePlus className="size-4 text-brand-600" /> Add a screenshot
            </h3>
            <ActionForm action={uploadScreenshotAction} className="mt-3 space-y-4" submitLabel="Add screenshot" pendingLabel="Uploading…" resetOnSuccess>
              <input type="hidden" name="projectId" value={project.id} />
              <ImageUploadField name="image" label="Image file" hint="Large images are resized to fit in your browser before upload." />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="shot-caption" className="text-[13px] font-medium text-ink-soft">Caption (optional)</label>
                  <Input id="shot-caption" name="caption" placeholder="e.g. Owner dashboard — branch KPIs" maxLength={200} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="shot-url" className="text-[13px] font-medium text-ink-soft">…or an image URL (optional)</label>
                  <Input id="shot-url" name="externalUrl" type="url" placeholder="https://…" />
                </div>
              </div>
            </ActionForm>
          </div>
        </AdminCard>

        <AdminCard title={`Linked APK releases (${project.apkReleases.length})`} description="Releases are linked through the GitHub repository field above, or from the APK Library admin.">
          {project.apkReleases.length === 0 ? (
            <p className="text-sm text-muted">No APK releases linked to this project yet.</p>
          ) : (
            <ul className="space-y-2">
              {project.apkReleases.map((r) => (
                <li key={r.id} className="flex items-center justify-between rounded-xl border border-line px-3.5 py-2.5 text-sm">
                  <span className="font-mono text-xs font-semibold text-ink">{r.tagName}</span>
                  <span className="text-xs text-muted">{r._count.assets} APK file{r._count.assets === 1 ? '' : 's'}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/apks" className={buttonClass('secondary', 'sm', 'mt-4')}>
            Manage APK library
          </Link>
        </AdminCard>
      </div>
    </>
  );
}
