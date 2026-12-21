import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { AdminPageHeader, AdminCard } from '@/components/admin/page-header';
import { ConfirmButton } from '@/components/admin/confirm-button';
import { CertificateForm } from '@/components/admin/certificate-form';
import { deleteCertificateAction } from '@/app/admin/actions';
import { buttonClass } from '@/components/ui/button';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function EditCertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cert = await prisma.certificate.findUnique({ where: { id }, include: { media: { select: { id: true } } } });
  if (!cert) notFound();

  return (
    <>
      <AdminPageHeader
        title={cert.title}
        description={`Issued by ${cert.issuer}`}
        back={
          <Link href="/admin/certificates" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
            <ArrowLeft className="size-4" /> Back to certificates
          </Link>
        }
        action={
          <form action={deleteCertificateAction.bind(null, cert.id)}>
            <ConfirmButton variant="dangerSoft" size="default" confirm={`Delete “${cert.title}”? The uploaded image is removed too.`}>
              <Trash2 className="size-4" /> Delete certificate
            </ConfirmButton>
          </form>
        }
      />
      <AdminCard>
        <CertificateForm
          certificate={{
            id: cert.id,
            title: cert.title,
            issuer: cert.issuer,
            issuedAt: cert.issuedAt,
            credentialId: cert.credentialId,
            credentialUrl: cert.credentialUrl,
            description: cert.description,
            published: cert.published,
            sortOrder: cert.sortOrder,
          }}
          existingImageUrl={cert.media ? `/api/media/${cert.media.id}` : null}
        />
        <div className="mt-5 border-t border-line pt-4">
          <Link href="/certificates" target="_blank" className={buttonClass('secondary', 'sm')}>
            View public Certificates page
          </Link>
        </div>
      </AdminCard>
    </>
  );
}
