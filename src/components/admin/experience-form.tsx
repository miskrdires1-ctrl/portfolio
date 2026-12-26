import { ActionForm } from '@/components/admin/action-form';
import { Input, Label, Textarea } from '@/components/ui/field';
import { saveExperienceAction } from '@/app/admin/actions';

export type ExperienceFormData = {
  id: string;
  kind: string;
  role: string;
  organization: string;
  location: string | null;
  startDate: string;
  endDate: string | null;
  summary: string;
  highlights: string[];
  url: string | null;
  sortOrder: number;
  published: boolean;
};

export function ExperienceForm({ item }: { item?: ExperienceFormData }) {
  const e = item;
  return (
    <ActionForm
      action={saveExperienceAction}
      className="space-y-4"
      submitLabel={e ? 'Save experience' : 'Add experience'}
      pendingLabel={e ? 'Saving…' : 'Adding…'}
      footer={
        <span className="text-xs leading-relaxed text-muted">
          Describe real work only. Leave “End date” empty if the engagement is ongoing (shown as Present).
        </span>
      }
    >
      {e ? <input type="hidden" name="id" value={e.id} /> : null}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="exp-kind">Category</Label>
        <select
          id="exp-kind"
          name="kind"
          defaultValue={e?.kind ?? 'independent'}
          className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 sm:max-w-sm"
        >
          <option value="independent">Independent product — software I initiated and developed</option>
          <option value="employment">Professional experience — employment or organizational role</option>
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="exp-role">Role</Label>
          <Input id="exp-role" name="role" defaultValue={e?.role ?? ''} required minLength={2} maxLength={120} placeholder="e.g. Full-stack developer" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="exp-org">Organization</Label>
          <Input id="exp-org" name="organization" defaultValue={e?.organization ?? ''} required minLength={2} maxLength={120} placeholder="e.g. Freelance / client name" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="exp-start">Start (YYYY-MM)</Label>
          <Input id="exp-start" name="startDate" defaultValue={e?.startDate ?? ''} required pattern="\d{4}-\d{2}" placeholder="2026-08" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="exp-end">End (YYYY-MM)</Label>
          <Input id="exp-end" name="endDate" defaultValue={e?.endDate ?? ''} pattern="\d{4}-\d{2}" placeholder="Empty = Present" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="exp-loc">Location</Label>
          <Input id="exp-loc" name="location" defaultValue={e?.location ?? ''} maxLength={120} placeholder="Addis Ababa, Ethiopia / Remote" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="exp-sort">Sort order</Label>
          <Input id="exp-sort" name="sortOrder" type="number" defaultValue={e?.sortOrder ?? 0} />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="exp-url">Link (optional)</Label>
        <Input id="exp-url" name="url" type="url" defaultValue={e?.url ?? ''} placeholder="https://github.com/…" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="exp-summary">Summary</Label>
        <Textarea id="exp-summary" name="summary" defaultValue={e?.summary ?? ''} required minLength={20} maxLength={1200} className="min-h-24" placeholder="What you built and what it does — at least 20 characters." />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="exp-highlights">Highlights (one per line)</Label>
        <Textarea id="exp-highlights" name="highlights" defaultValue={(e?.highlights ?? []).join('\n')} className="min-h-24" placeholder={'Built the API and Android app\nRolled out to 3 branches'} />
      </div>
      <label className="flex w-fit cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-canvas/40 px-3.5 py-3">
        <input type="checkbox" name="published" defaultChecked={e ? e.published : true} className="mt-0.5 size-4 accent-[#0a66c2]" />
        <span>
          <span className="block text-sm font-semibold text-ink">Published</span>
          <span className="mt-0.5 block text-xs text-muted">Show on the public Experience timeline.</span>
        </span>
      </label>
    </ActionForm>
  );
}
