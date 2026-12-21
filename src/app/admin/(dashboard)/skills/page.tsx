import { ChevronDown, Plus, Trash2, Wrench } from 'lucide-react';
import { AdminPageHeader, AdminCard } from '@/components/admin/page-header';
import { ActionForm } from '@/components/admin/action-form';
import { ConfirmButton } from '@/components/admin/confirm-button';
import {
  deleteSkillAction,
  deleteSkillCategoryAction,
  saveSkillAction,
  saveSkillCategoryAction,
} from '@/app/admin/actions';
import { Input, Label, Select } from '@/components/ui/field';
import { prisma } from '@/lib/prisma';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const LEVELS = [
  { value: 1, label: '1 — Learning' },
  { value: 2, label: '2 — Basic' },
  { value: 3, label: '3 — Working' },
  { value: 4, label: '4 — Strong' },
  { value: 5, label: '5 — Expert' },
];

function LevelMeter({ level }: { level: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Level ${level} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={cn('h-1.5 w-3 rounded-full', n <= level ? 'bg-brand-600' : 'bg-line')} />
      ))}
    </span>
  );
}

export default async function AdminSkillsPage() {
  const categories = await prisma.skillCategory.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { skills: { orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] } },
  });
  const totalSkills = categories.reduce((n, c) => n + c.skills.length, 0);

  return (
    <>
      <AdminPageHeader
        title="Skills"
        description="Skill categories and individual skills shown on the Skills page. The GitHub language footprint there is computed automatically from synced repositories."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <AdminCard title="Add a skill category" description="e.g. Backend, Mobile, Databases, DevOps.">
          <ActionForm action={saveSkillCategoryAction} className="space-y-3" submitLabel="Add category" pendingLabel="Adding…" size="sm" resetOnSuccess>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="new-cat-name">Category name</Label>
                <Input id="new-cat-name" name="name" required minLength={2} maxLength={80} placeholder="Backend" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="new-cat-sort">Sort order</Label>
                <Input id="new-cat-sort" name="sortOrder" type="number" defaultValue={categories.length} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="new-cat-desc">Description (optional)</Label>
              <Input id="new-cat-desc" name="description" maxLength={200} placeholder="What this group covers" />
            </div>
          </ActionForm>
        </AdminCard>

        <AdminCard title="Summary">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-line bg-canvas/50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Categories</p>
              <p className="tabular mt-1.5 text-2xl font-bold text-ink">{categories.length}</p>
            </div>
            <div className="rounded-xl border border-line bg-canvas/50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Skills</p>
              <p className="tabular mt-1.5 text-2xl font-bold text-ink">{totalSkills}</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Deleting a category also deletes the skills inside it. Levels are 1–5 and shown as a simple meter on the public page.
          </p>
        </AdminCard>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <Wrench className="mx-auto size-8 text-faint" />
          <p className="mt-3 text-sm font-medium text-ink">No skill categories yet</p>
          <p className="mt-1 text-sm text-muted">Add your first category above, then attach skills to it.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {categories.map((cat) => (
            <section key={cat.id} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <div className="flex flex-col gap-3 border-b border-line bg-canvas/50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-ink">{cat.name}</h2>
                  <p className="mt-0.5 text-xs text-muted">
                    {cat.skills.length} skill{cat.skills.length === 1 ? '' : 's'}
                    {cat.description ? ` · ${cat.description}` : ''}
                  </p>
                </div>
                <form action={deleteSkillCategoryAction.bind(null, cat.id)}>
                  <ConfirmButton confirm={`Delete category “${cat.name}” and its ${cat.skills.length} skill${cat.skills.length === 1 ? '' : 's'}?`}>
                    <Trash2 className="size-3.5" /> Delete category
                  </ConfirmButton>
                </form>
              </div>

              <details className="group border-b border-line px-4 py-3 sm:px-5">
                <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-brand-700 [&::-webkit-details-marker]:hidden">
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" /> Edit category
                </summary>
                <ActionForm action={saveSkillCategoryAction} className="mt-3 space-y-3" submitLabel="Save category" pendingLabel="Saving…" size="sm">
                  <input type="hidden" name="id" value={cat.id} />
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={`cat-name-${cat.id}`}>Name</Label>
                      <Input id={`cat-name-${cat.id}`} name="name" defaultValue={cat.name} required />
                    </div>
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <Label htmlFor={`cat-desc-${cat.id}`}>Description</Label>
                      <Input id={`cat-desc-${cat.id}`} name="description" defaultValue={cat.description ?? ''} />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 sm:w-40">
                    <Label htmlFor={`cat-sort-${cat.id}`}>Sort order</Label>
                    <Input id={`cat-sort-${cat.id}`} name="sortOrder" type="number" defaultValue={cat.sortOrder} />
                  </div>
                </ActionForm>
              </details>

              {cat.skills.length === 0 ? (
                <p className="px-4 py-4 text-sm text-muted sm:px-5">No skills in this category yet.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {cat.skills.map((skill) => (
                    <li key={skill.id} className="px-4 py-3 sm:px-5">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-ink">{skill.name}</span>
                            <LevelMeter level={skill.level} />
                          </div>
                          {skill.evidence ? <p className="mt-0.5 text-xs text-muted">Evidence: {skill.evidence}</p> : null}
                        </div>
                        <form action={deleteSkillAction.bind(null, skill.id)}>
                          <ConfirmButton confirm={`Delete skill “${skill.name}”?`}>
                            <Trash2 className="size-3.5" /> Delete
                          </ConfirmButton>
                        </form>
                      </div>
                      <details className="group mt-2">
                        <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-brand-700 [&::-webkit-details-marker]:hidden">
                          <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" /> Edit skill
                        </summary>
                        <ActionForm action={saveSkillAction} className="mt-2.5 space-y-3 rounded-xl border border-line bg-canvas/40 p-3.5" submitLabel="Save skill" pendingLabel="Saving…" size="sm">
                          <input type="hidden" name="id" value={skill.id} />
                          <input type="hidden" name="categoryId" value={cat.id} />
                          <div className="grid gap-3 sm:grid-cols-4">
                            <div className="flex flex-col gap-1.5">
                              <Label htmlFor={`skill-name-${skill.id}`}>Name</Label>
                              <Input id={`skill-name-${skill.id}`} name="name" defaultValue={skill.name} required />
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <Label htmlFor={`skill-level-${skill.id}`}>Level</Label>
                              <Select id={`skill-level-${skill.id}`} name="level" defaultValue={String(skill.level)}>
                                {LEVELS.map((l) => (
                                  <option key={l.value} value={l.value}>
                                    {l.label}
                                  </option>
                                ))}
                              </Select>
                            </div>
                            <div className="flex flex-col gap-1.5 sm:col-span-2">
                              <Label htmlFor={`skill-evidence-${skill.id}`}>Evidence (which shipped project proves it)</Label>
                              <Input id={`skill-evidence-${skill.id}`} name="evidence" defaultValue={skill.evidence ?? ''} placeholder="e.g. AUREVIA API (NestJS + Prisma)" />
                            </div>
                          </div>
                          <div className="flex flex-col gap-1.5 sm:w-40">
                            <Label htmlFor={`skill-sort-${skill.id}`}>Sort order</Label>
                            <Input id={`skill-sort-${skill.id}`} name="sortOrder" type="number" defaultValue={skill.sortOrder} />
                          </div>
                        </ActionForm>
                      </details>
                    </li>
                  ))}
                </ul>
              )}

              <div className="border-t border-line bg-canvas/30 px-4 py-4 sm:px-5">
                <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                  <Plus className="size-3.5" /> Add skill to {cat.name}
                </p>
                <ActionForm action={saveSkillAction} className="space-y-3" submitLabel="Add skill" pendingLabel="Adding…" size="sm" resetOnSuccess>
                  <input type="hidden" name="categoryId" value={cat.id} />
                  <div className="grid gap-3 sm:grid-cols-4">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={`new-skill-name-${cat.id}`}>Skill name</Label>
                      <Input id={`new-skill-name-${cat.id}`} name="name" required placeholder="PostgreSQL" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={`new-skill-level-${cat.id}`}>Level</Label>
                      <Select id={`new-skill-level-${cat.id}`} name="level" defaultValue="4">
                        {LEVELS.map((l) => (
                          <option key={l.value} value={l.value}>
                            {l.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <Label htmlFor={`new-skill-evidence-${cat.id}`}>Evidence (optional)</Label>
                      <Input id={`new-skill-evidence-${cat.id}`} name="evidence" placeholder="Which shipped project proves it" />
                    </div>
                  </div>
                </ActionForm>
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
