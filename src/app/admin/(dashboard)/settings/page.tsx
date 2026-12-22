import { AdminPageHeader, AdminCard } from '@/components/admin/page-header';
import { ActionForm } from '@/components/admin/action-form';
import { changePasswordAction, saveSettingsAction } from '@/app/admin/actions';
import { Badge } from '@/components/ui/badge';
import { Input, Label, Textarea } from '@/components/ui/field';
import { getSettings } from '@/lib/settings';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  const emailConfigured = Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL);
  const tokenConfigured = Boolean(process.env.GITHUB_TOKEN);

  const fields: { key: keyof typeof settings; label: string; hint?: string; type?: string; placeholder?: string }[] = [
    { key: 'site_title', label: 'Site title', hint: 'Browser tab and search title.' },
    { key: 'site_tagline', label: 'Site tagline', hint: 'Hero paragraph, metadata and social cards.' },
    { key: 'display_name', label: 'Display name', hint: 'Shown in the logo, hero heading and footer.' },
    { key: 'role_title', label: 'Role / headline', hint: 'Shown under the logo and under your name in the hero.' },
    { key: 'contact_email', label: 'Contact email', hint: 'Public email shown on Contact, in the footer and in the CV. Leave empty to hide it.', type: 'email', placeholder: 'you@example.com' },
    { key: 'phone', label: 'Phone', hint: 'Optional — shown in the footer, Contact page and CV.', type: 'tel', placeholder: '+251 …' },
    { key: 'github_username', label: 'GitHub username', hint: 'Used for GitHub sync and the profile link.' },
    { key: 'location', label: 'Location', hint: 'Shown in the footer and Contact page.', placeholder: 'Addis Ababa, Ethiopia' },
    { key: 'availability', label: 'Availability', hint: 'Status pill shown in the hero and on the About page.' },
    { key: 'linkedin_url', label: 'LinkedIn URL', hint: 'Optional — full https:// link.', type: 'url', placeholder: 'https://linkedin.com/in/…' },
    { key: 'twitter_url', label: 'X / Twitter URL', hint: 'Optional — full https:// link.', type: 'url', placeholder: 'https://x.com/…' },
    { key: 'telegram_url', label: 'Telegram URL', hint: 'Optional — full https:// link.', type: 'url', placeholder: 'https://t.me/…' },
    { key: 'youtube_url', label: 'YouTube URL', hint: 'Optional — full https:// link.', type: 'url', placeholder: 'https://youtube.com/@…' },
    { key: 'cv_url', label: 'CV link override', hint: 'Optional. Leave empty to serve the generated CV PDF at /api/cv.', type: 'url', placeholder: 'https://…' },
  ];

  return (
    <>
      <AdminPageHeader title="Settings" description="Site-wide content, environment status and admin password. Settings are stored in PostgreSQL." />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <AdminCard title="Site settings" description="Changes apply across the public site as soon as you save.">
            <ActionForm action={saveSettingsAction} className="space-y-4" submitLabel="Save settings" pendingLabel="Saving…">
              <div className="grid gap-4 sm:grid-cols-2">
                {fields.map((f) => (
                  <div key={f.key} className="flex flex-col gap-1.5">
                    <Label htmlFor={`set-${f.key}`}>{f.label}</Label>
                    <Input id={`set-${f.key}`} name={f.key} type={f.type ?? 'text'} defaultValue={settings[f.key]} placeholder={f.placeholder} />
                    {f.hint ? <p className="text-xs leading-relaxed text-muted">{f.hint}</p> : null}
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="set-contact_intro">Contact page intro</Label>
                <Textarea id="set-contact_intro" name="contact_intro" defaultValue={settings.contact_intro} maxLength={600} className="min-h-20" />
              </div>
            </ActionForm>
          </AdminCard>

          <AdminCard title="Change admin password" description="Uses scrypt hashing with a per-password salt. Changing it signs out every other session.">
            <ActionForm action={changePasswordAction} className="space-y-4" submitLabel="Change password" pendingLabel="Updating…" resetOnSuccess>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pw-current">Current password</Label>
                  <Input id="pw-current" name="current" type="password" autoComplete="current-password" required />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pw-next">New password</Label>
                  <Input id="pw-next" name="next" type="password" autoComplete="new-password" required minLength={10} />
                  <p className="text-xs text-muted">At least 10 characters.</p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pw-confirm">Confirm new password</Label>
                  <Input id="pw-confirm" name="confirm" type="password" autoComplete="new-password" required minLength={10} />
                </div>
              </div>
            </ActionForm>
          </AdminCard>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <AdminCard title="Environment status" description="Read-only. Change these in your hosting provider's environment variables and redeploy.">
            <ul className="space-y-3 text-sm">
              <li className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas/40 px-3.5 py-3">
                <div>
                  <p className="font-semibold text-ink">GitHub token</p>
                  <p className="text-xs text-muted">GITHUB_TOKEN — needed to publish APKs and raise the sync rate limit.</p>
                </div>
                <Badge variant={tokenConfigured ? 'positive' : 'warn'}>{tokenConfigured ? 'Configured' : 'Missing'}</Badge>
              </li>
              <li className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas/40 px-3.5 py-3">
                <div>
                  <p className="font-semibold text-ink">Contact email notifications</p>
                  <p className="text-xs text-muted">RESEND_API_KEY + CONTACT_TO_EMAIL. Without them messages are stored in the inbox only.</p>
                </div>
                <Badge variant={emailConfigured ? 'positive' : 'warn'}>{emailConfigured ? 'Configured' : 'Not configured'}</Badge>
              </li>
              <li className="rounded-xl border border-line bg-canvas/40 px-3.5 py-3">
                <p className="font-semibold text-ink">Public site URL</p>
                <p className="mt-0.5 break-all font-mono text-xs text-muted">{siteUrl}</p>
                <p className="mt-1 text-xs text-muted">Set via NEXT_PUBLIC_SITE_URL — used for canonical links, sitemap and Open Graph URLs.</p>
              </li>
            </ul>
          </AdminCard>

          <AdminCard title="How content flows">
            <ul className="space-y-2.5 text-sm leading-relaxed text-ink-soft">
              <li><span className="font-semibold text-ink">Projects &amp; screenshots</span> — written here; each save is live immediately.</li>
              <li><span className="font-semibold text-ink">GitHub repositories</span> — imported by “Sync from GitHub”; hidden/pinned flags are preserved on re-sync.</li>
              <li><span className="font-semibold text-ink">APK releases</span> — either published here straight to GitHub Releases, or imported from GitHub; manual entries stay local.</li>
              <li><span className="font-semibold text-ink">Images</span> — stored in PostgreSQL and served with immutable caching; deleted with their parent record.</li>
            </ul>
          </AdminCard>
        </div>
      </div>
    </>
  );
}
