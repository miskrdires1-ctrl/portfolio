import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { AdminPageHeader, AdminCard } from '@/components/admin/page-header';
import { ConfirmButton } from '@/components/admin/confirm-button';
import { ExperienceForm } from '@/components/admin/experience-form';
import { deleteExperienceAction } from '@/app/admin/actions';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function EditExperiencePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await prisma.experienceItem.findUnique({ where: { id } });
  if (!item) notFound();

  return (
    <>
      <AdminPageHeader
        title={item.role}
        description={item.organization}
        back={
          <Link href="/admin/experience" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
            <ArrowLeft className="size-4" /> Back to experience
          </Link>
        }
        action={
          <form action={deleteExperienceAction.bind(null, item.id)}>
            <ConfirmButton variant="dangerSoft" size="default" confirm={`Delete “${item.role}” at ${item.organization}?`}>
              <Trash2 className="size-4" /> Delete entry
            </ConfirmButton>
          </form>
        }
      />
      <AdminCard>
        <ExperienceForm
          item={{
            id: item.id,
            kind: item.kind,
            role: item.role,
            organization: item.organization,
            location: item.location,
            startDate: item.startDate,
            endDate: item.endDate,
            summary: item.summary,
            highlights: item.highlights,
            url: item.url,
            sortOrder: item.sortOrder,
            published: item.published,
          }}
        />
      </AdminCard>
    </>
  );
}
