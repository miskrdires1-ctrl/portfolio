import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { AdminPageHeader, AdminCard } from '@/components/admin/page-header';
import { ProjectForm } from '@/components/admin/project-form';

export const dynamic = 'force-dynamic';

export default function NewProjectPage() {
  return (
    <>
      <AdminPageHeader
        title="New project"
        description="Write the case study, set the links, then upload screenshots on the next screen."
        back={
          <Link href="/admin/projects" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
            <ArrowLeft className="size-4" /> Back to projects
          </Link>
        }
      />
      <AdminCard>
        <ProjectForm />
      </AdminCard>
    </>
  );
}
