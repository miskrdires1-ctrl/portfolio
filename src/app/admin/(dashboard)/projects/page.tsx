import Link from 'next/link';
import { ExternalLink, FolderKanban, Pencil, Plus, Star, Smartphone } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/page-header';
import { ConfirmButton } from '@/components/admin/confirm-button';
import { deleteProjectAction } from '@/app/admin/actions';
import { buttonClass } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { prisma } from '@/lib/prisma';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const STATUS_VARIANT: Record<string, 'positive' | 'brand' | 'warn' | 'outline'> = {
  LIVE: 'positive',
  SHIPPED: 'brand',
  PROTOTYPE: 'warn',
  ARCHIVED: 'outline',
};

export default async function AdminProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: [{ sortOrder: 'asc' }, { updatedAt: 'desc' }],
    include: {
      _count: { select: { screenshots: true, apkReleases: true } },
    },
  });

  return (
    <>
      <AdminPageHeader
        title="Projects"
        description="Curated case studies shown on the public portfolio. Add projects, write case studies and manage screenshots without touching code."
        action={
          <Link href="/admin/projects/new" className={buttonClass('default', 'default')}>
            <Plus className="size-4" /> New project
          </Link>
        }
      />

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <FolderKanban className="mx-auto size-8 text-faint" />
          <h2 className="mt-3 text-base font-semibold text-ink">No projects yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">Create your first case study, or seed the database with your GitHub projects.</p>
          <Link href="/admin/projects/new" className={buttonClass('default', 'default', 'mt-5')}>
            <Plus className="size-4" /> New project
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="hidden grid-cols-12 gap-3 border-b border-line bg-canvas/60 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted md:grid">
            <span className="col-span-5">Project</span>
            <span className="col-span-2">Status</span>
            <span className="col-span-2">Content</span>
            <span className="col-span-2">Updated</span>
            <span className="col-span-1 text-right">Actions</span>
          </div>
          <ul className="divide-y divide-line">
            {projects.map((p) => (
              <li key={p.id} className="grid grid-cols-1 gap-3 px-4 py-4 md:grid-cols-12 md:items-center">
                <div className="min-w-0 md:col-span-5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link href={`/admin/projects/${p.id}`} className="truncate text-sm font-semibold text-ink hover:text-brand-700">
                      {p.title}
                    </Link>
                    {p.featured ? (
                      <Badge variant="brand">
                        <Star className="size-3" /> Featured
                      </Badge>
                    ) : null}
                    {!p.published ? <Badge variant="warn">Draft</Badge> : null}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    /projects/{p.slug} · {p.category}
                    {p.year ? ` · ${p.year}` : ''}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <Badge variant={STATUS_VARIANT[p.status] ?? 'outline'}>{p.status}</Badge>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted md:col-span-2">
                  <span>{p._count.screenshots} screenshot{p._count.screenshots === 1 ? '' : 's'}</span>
                  <span className="inline-flex items-center gap-1">
                    <Smartphone className="size-3.5" /> {p._count.apkReleases}
                  </span>
                </div>
                <div className="text-xs text-muted md:col-span-2">{formatDate(p.updatedAt)}</div>
                <div className="flex items-center gap-1.5 md:col-span-1 md:justify-end">
                  {p.published ? (
                    <Link href={`/projects/${p.slug}`} target="_blank" aria-label={`View ${p.title} on the public site`} title="View public page" className={buttonClass('ghost', 'icon')}>
                      <ExternalLink className="size-4" />
                    </Link>
                  ) : null}
                  <Link href={`/admin/projects/${p.id}`} aria-label={`Edit ${p.title}`} title="Edit project" className={buttonClass('secondary', 'icon')}>
                    <Pencil className="size-4" />
                  </Link>
                  <form action={deleteProjectAction.bind(null, p.id)}>
                    <ConfirmButton confirm={`Delete “${p.title}”? This also deletes its screenshots and unlinks its APK releases. The GitHub repository is not touched.`} aria-label={`Delete ${p.title}`} title="Delete project" className="size-9 px-0">
                      <span aria-hidden>×</span>
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
