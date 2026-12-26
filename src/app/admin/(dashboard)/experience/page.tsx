import Link from 'next/link';
import { Briefcase, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminPageHeader, AdminCard } from '@/components/admin/page-header';
import { ConfirmButton } from '@/components/admin/confirm-button';
import { ExperienceForm } from '@/components/admin/experience-form';
import { deleteExperienceAction } from '@/app/admin/actions';
import { buttonClass } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { prisma } from '@/lib/prisma';
import { formatMonth } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminExperiencePage() {
  const items = await prisma.experienceItem.findMany({
    orderBy: [{ sortOrder: 'asc' }, { startDate: 'desc' }, { createdAt: 'desc' }],
  });

  return (
    <>
      <AdminPageHeader
        title="Experience"
        description="Experience shown on the public site, split into Independent Products (software you initiated) and Professional Experience (employment and organizational roles). Add real entries only."
        action={
          <a href="#add-experience" className={buttonClass('default', 'default')}>
            <Plus className="size-4" /> Add entry
          </a>
        }
      />

      <div className="space-y-6">
        <AdminCard title={`Timeline entries (${items.length})`}>
          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line px-6 py-12 text-center">
              <Briefcase className="mx-auto size-8 text-faint" />
              <p className="mt-3 text-sm font-medium text-ink">No experience entries yet</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-muted">Add your first engagement below. The public page shows an honest empty state until then.</p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {items.map((item) => (
                <li key={item.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-semibold text-ink">{item.role}</p>
                      <span className="text-sm text-muted">· {item.organization}</span>
                      <Badge variant={item.kind === 'employment' ? 'default' : 'panel'}>{item.kind === 'employment' ? 'Employment' : 'Independent'}</Badge>
                      <Badge variant={item.published ? 'positive' : 'warn'}>{item.published ? 'Published' : 'Hidden'}</Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {formatMonth(item.startDate)} — {formatMonth(item.endDate)}
                      {item.location ? ` · ${item.location}` : ''}
                      {item.highlights.length > 0 ? ` · ${item.highlights.length} highlight${item.highlights.length === 1 ? '' : 's'}` : ''}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">{item.summary}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noreferrer" className={buttonClass('secondary', 'sm')}>
                        <ExternalLink className="size-3.5" /> Link
                      </a>
                    ) : null}
                    <Link href={`/admin/experience/${item.id}`} className={buttonClass('secondary', 'sm')}>
                      <Pencil className="size-3.5" /> Edit
                    </Link>
                    <form action={deleteExperienceAction.bind(null, item.id)}>
                      <ConfirmButton confirm={`Delete “${item.role}” at ${item.organization}?`}>
                        <Trash2 className="size-3.5" /> Delete
                      </ConfirmButton>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>

        <div id="add-experience" className="scroll-mt-20">
          <AdminCard title="Add an experience entry">
            <ExperienceForm />
          </AdminCard>
        </div>
      </div>
    </>
  );
}
