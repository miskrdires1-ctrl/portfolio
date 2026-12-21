import { ActionForm } from '@/components/admin/action-form';
import { ImageUploadField } from '@/components/admin/image-upload-field';
import { Input, Label, Textarea } from '@/components/ui/field';
import { saveCertificateAction } from '@/app/admin/actions';

export type CertificateFormData = {
  id: string;
  title: string;
  issuer: string;
  issuedAt: Date | null;
  credentialId: string | null;
  credentialUrl: string | null;
  description: string | null;
  published: boolean;
  sortOrder: number;
};

export function CertificateForm({ certificate, existingImageUrl }: { certificate?: CertificateFormData; existingImageUrl?: string | null }) {
  const c = certificate;
  return (
    <ActionForm
      action={saveCertificateAction}
      className="space-y-4"
      submitLabel={c ? 'Save certificate' : 'Add certificate'}
      pendingLabel={c ? 'Saving…' : 'Adding…'}
      footer={
        <span className="text-xs leading-relaxed text-muted">
          Only add certificates you have actually earned. A “Verified” badge is shown only when a verification link is provided.
        </span>
      }
    >
      {c ? <input type="hidden" name="id" value={c.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cert-title">Certificate title</Label>
          <Input id="cert-title" name="title" defaultValue={c?.title ?? ''} required minLength={2} maxLength={160} placeholder="e.g. Meta Front-End Developer" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cert-issuer">Issuer</Label>
          <Input id="cert-issuer" name="issuer" defaultValue={c?.issuer ?? ''} required minLength={2} maxLength={120} placeholder="e.g. Coursera, freeCodeCamp" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cert-date">Issue date</Label>
          <Input id="cert-date" name="issuedAt" type="date" defaultValue={c?.issuedAt ? c.issuedAt.toISOString().slice(0, 10) : ''} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cert-cid">Credential ID</Label>
          <Input id="cert-cid" name="credentialId" defaultValue={c?.credentialId ?? ''} maxLength={120} />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="cert-url">Verification URL</Label>
          <Input id="cert-url" name="credentialUrl" type="url" defaultValue={c?.credentialUrl ?? ''} placeholder="https://…" />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="cert-desc">Description (optional)</Label>
        <Textarea id="cert-desc" name="description" defaultValue={c?.description ?? ''} maxLength={600} className="min-h-20" />
      </div>
      <ImageUploadField
        name="image"
        label="Certificate image (optional)"
        hint="A photo or scan of the certificate. Leave empty to show a clean placeholder card."
        existingUrl={existingImageUrl ?? undefined}
        removeName={c ? 'removeImage' : undefined}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cert-sort">Sort order</Label>
          <Input id="cert-sort" name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} />
        </div>
        <label className="flex cursor-pointer items-start gap-2.5 self-end rounded-xl border border-line bg-canvas/40 px-3.5 py-3">
          <input type="checkbox" name="published" defaultChecked={c ? c.published : true} className="mt-0.5 size-4 accent-[#0a66c2]" />
          <span>
            <span className="block text-sm font-semibold text-ink">Published</span>
            <span className="mt-0.5 block text-xs text-muted">Show on the public Certificates page.</span>
          </span>
        </label>
      </div>
    </ActionForm>
  );
}
