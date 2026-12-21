import Link from 'next/link';
import { Award, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminPageHeader, AdminCard } from '@/components/admin/page-header';
import { ConfirmButton } from '@/components/admin/confirm-button';
import { CertificateForm } from '@/components/admin/certificate-form';
import { deleteCertificateAction } from '@/app/admin/actions';
import { buttonClass } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { prisma } from '@/lib/prisma';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminCertificatesPage() {
  const certificates = await prisma.certificate.findMany({
    orderBy: [{ sortOrder: 'asc' }, { issuedAt: 'desc' }, { createdAt: 'desc' }],
    include: { media: { select: { id: true, filename: true } } },
  });

  return (
    <>
      <AdminPageHeader
        title="Certificates"
        description="Manage the verified certificates page. Only add credentials you have actually earned — every card shows the issuer and, when given, a verification link."
        action={
          <a href="#add-certificate" className={buttonClass('default', 'default')}>
            <Plus className="size-4" /> Add certificate
          </a>
        }
      />

      <div className="space-y-6">
        <AdminCard title={`Published certificates (${certificates.length})`}>
          {certificates.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line px-6 py-12 text-center">
              <Award className="mx-auto size-8 text-faint" />
              <p className="mt-3 text-sm font-medium text-ink">No certificates yet</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-muted">
                The public Certificates page honestly shows an empty state until you add real credentials with the form below.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {certificates.map((c) => {
                const image = c.media ? `/api/media/${c.media.id}` : null;
                return (
                  <li key={c.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                    <div className="h-20 w-full shrink-0 overflow-hidden rounded-lg border border-line bg-navy-950 sm:w-32">
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={image} alt={c.title} className="h-full w-full object-cover" />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-[10px] font-semibold uppercase tracking-[0.12em] text-white/40">No image</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-semibold text-ink">{c.title}</p>
                        <Badge variant={c.published ? 'positive' : 'warn'}>{c.published ? 'Published' : 'Hidden'}</Badge>
                        {c.credentialUrl ? <Badge variant="brand">Verified link</Badge> : <Badge variant="outline">No verification link</Badge>}
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {c.issuer}
                        {c.issuedAt ? ` · ${formatDate(c.issuedAt)}` : ''}
                        {c.credentialId ? ` · ID ${c.credentialId}` : ''}
                      </p>
                      {c.description ? <p className="mt-1 line-clamp-2 text-[13px] text-ink-soft">{c.description}</p> : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {c.credentialUrl ? (
                        <a href={c.credentialUrl} target="_blank" rel="noreferrer" className={buttonClass('secondary', 'sm')}>
                          <ExternalLink className="size-3.5" /> Verify
                        </a>
                      ) : null}
                      <Link href={`/admin/certificates/${c.id}`} className={buttonClass('secondary', 'sm')}>
                        <Pencil className="size-3.5" /> Edit
                      </Link>
                      <form action={deleteCertificateAction.bind(null, c.id)}>
                        <ConfirmButton confirm={`Delete “${c.title}”? The uploaded image is removed too.`}>
                          <Trash2 className="size-3.5" /> Delete
                        </ConfirmButton>
                      </form>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </AdminCard>

        <div id="add-certificate" className="scroll-mt-20">
          <AdminCard title="Add a certificate" description="Stored in PostgreSQL and shown on the public Certificates page immediately.">
            <CertificateForm />
          </AdminCard>
        </div>
      </div>
    </>
  );
}
