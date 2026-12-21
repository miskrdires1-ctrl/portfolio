import { ActionForm } from '@/components/admin/action-form';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { saveProjectAction } from '@/app/admin/actions';

export type ProjectFormData = {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  summary: string;
  description: string;
  role: string | null;
  category: string;
  status: string;
  year: number | null;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  repoUrl: string | null;
  liveUrl: string | null;
  liveLabel: string | null;
  liveNote: string | null;
  githubRepo: string | null;
  techStack: string[];
  features: string[];
  architecture: string[];
};

const CATEGORIES = ['Web App', 'Android App', 'Full Stack', 'API', 'Prototype', 'Tooling', 'Other'];
const STATUSES = [
  { value: 'LIVE', label: 'LIVE — deployed and reachable' },
  { value: 'SHIPPED', label: 'SHIPPED — released source / APK' },
  { value: 'PROTOTYPE', label: 'PROTOTYPE — early build' },
  { value: 'ARCHIVED', label: 'ARCHIVED — no longer maintained' },
];

function Checkbox({ name, label, hint, defaultChecked }: { name: string; label: string; hint?: string; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-canvas/40 px-3.5 py-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 size-4 accent-[#0a66c2]" />
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs leading-relaxed text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

export function ProjectForm({ project }: { project?: ProjectFormData }) {
  const p = project;
  const categories = p && !CATEGORIES.includes(p.category) ? [p.category, ...CATEGORIES] : CATEGORIES;
  return (
    <ActionForm
      action={saveProjectAction}
      className="space-y-5"
      submitLabel={p ? 'Save project' : 'Create project'}
      pendingLabel={p ? 'Saving…' : 'Creating…'}
      footer={
        p ? (
          <span className="text-xs leading-relaxed text-muted">Changes appear on the public site immediately after saving.</span>
        ) : (
          <span className="text-xs leading-relaxed text-muted">After creating, you can upload screenshots on the next screen.</span>
        )
      }
    >
      {p ? <input type="hidden" name="id" value={p.id} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" htmlFor="pf-title">
          <Input id="pf-title" name="title" defaultValue={p?.title ?? ''} required minLength={2} maxLength={120} placeholder="AUREVIA — Hotel & Restaurant ERP" />
        </Field>
        <Field label="Slug" htmlFor="pf-slug" hint="Public URL: /projects/<slug>. Leave empty to generate from the title.">
          <Input id="pf-slug" name="slug" defaultValue={p?.slug ?? ''} placeholder="aurevia" />
        </Field>
      </div>

      <Field label="Tagline" htmlFor="pf-tagline" hint="One short line shown under the title.">
        <Input id="pf-tagline" name="tagline" defaultValue={p?.tagline ?? ''} required minLength={2} maxLength={160} />
      </Field>

      <Field label="Summary" htmlFor="pf-summary" hint="Two or three sentences shown on project cards.">
        <Textarea id="pf-summary" name="summary" defaultValue={p?.summary ?? ''} required minLength={10} maxLength={600} className="min-h-20" />
      </Field>

      <Field label="Overview / case study" htmlFor="pf-description" hint="Full case study body. Separate paragraphs with a blank line. Minimum 20 characters.">
        <Textarea id="pf-description" name="description" defaultValue={p?.description ?? ''} required minLength={20} className="min-h-48" />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Category" htmlFor="pf-category">
          <Select id="pf-category" name="category" defaultValue={p?.category ?? 'Web App'}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Status" htmlFor="pf-status">
          <Select id="pf-status" name="status" defaultValue={p?.status ?? 'SHIPPED'}>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Year" htmlFor="pf-year">
            <Input id="pf-year" name="year" type="number" min={2000} max={2100} defaultValue={p?.year ?? new Date().getFullYear()} />
          </Field>
          <Field label="Sort order" htmlFor="pf-sort">
            <Input id="pf-sort" name="sortOrder" type="number" defaultValue={p?.sortOrder ?? 0} />
          </Field>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Role" htmlFor="pf-role" hint="Optional — e.g. Full-stack developer & Android.">
          <Input id="pf-role" name="role" defaultValue={p?.role ?? ''} maxLength={120} />
        </Field>
        <Field label="GitHub repository" htmlFor="pf-repo" hint="owner/name — links the project to the synced GitHub repo and its APK releases.">
          <Input id="pf-repo" name="githubRepo" defaultValue={p?.githubRepo ?? ''} placeholder="miskrdires1-ctrl/aurevia" />
        </Field>
      </div>

      <fieldset className="rounded-xl border border-line p-4">
        <legend className="px-1.5 text-[13px] font-semibold text-ink">Links</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Live URL" htmlFor="pf-live" hint="Only paste an address that actually opens the deployed app.">
            <Input id="pf-live" name="liveUrl" type="url" defaultValue={p?.liveUrl ?? ''} placeholder="https://…" />
          </Field>
          <Field label="Repository URL" htmlFor="pf-repourl">
            <Input id="pf-repourl" name="repoUrl" type="url" defaultValue={p?.repoUrl ?? ''} placeholder="https://github.com/…" />
          </Field>
          <Field label="Live button label" htmlFor="pf-livelabel" hint="Optional — e.g. Open AUREVIA web app.">
            <Input id="pf-livelabel" name="liveLabel" defaultValue={p?.liveLabel ?? ''} maxLength={80} />
          </Field>
          <Field label="Live note" htmlFor="pf-livenote" hint="Optional, honest context shown next to the live link (e.g. trial URL, login needed).">
            <Input id="pf-livenote" name="liveNote" defaultValue={p?.liveNote ?? ''} maxLength={200} />
          </Field>
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Tech stack" htmlFor="pf-tech" hint="Comma or newline separated.">
          <Textarea id="pf-tech" name="techStack" defaultValue={(p?.techStack ?? []).join('\n')} className="min-h-32" placeholder={'Next.js 15\nNestJS 11\nPostgreSQL'} />
        </Field>
        <Field label="Key features" htmlFor="pf-features" hint="One feature per line. Markdown bullets are stripped.">
          <Textarea id="pf-features" name="features" defaultValue={(p?.features ?? []).join('\n')} className="min-h-32" />
        </Field>
        <Field label="Architecture" htmlFor="pf-arch" hint="One step or layer per line — shown as a numbered list.">
          <Textarea id="pf-arch" name="architecture" defaultValue={(p?.architecture ?? []).join('\n')} className="min-h-32" />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Checkbox name="published" label="Published" hint="Show this project on the public portfolio." defaultChecked={p ? p.published : true} />
        <Checkbox name="featured" label="Featured" hint="Highlight on the home page and at the top of Projects." defaultChecked={p?.featured ?? false} />
      </div>
    </ActionForm>
  );
}
