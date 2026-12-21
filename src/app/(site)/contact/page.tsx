import type { Metadata } from 'next';
import { ArrowUpRight, Clock, Mail, MapPin, MessageSquareText } from 'lucide-react';
import { PageHero } from '@/components/site/section';
import { ContactForm } from '@/components/site/contact-form';
import { GithubIcon } from '@/components/site/github-icon';
import { getSettings } from '@/lib/settings';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Send a message through the working contact form — server-side validated, spam protected and delivered to the admin inbox.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const settings = await getSettings();
  let emailConfigured = Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL);
  try {
    // Surface the real notification mode without exposing any secrets.
    emailConfigured = Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL);
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    emailConfigured = false;
  }

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Tell me what you want to build"
        description="A working contact form: validated on the client for fast feedback and again on the server, protected by a honeypot, a time trap and per-connection rate limits. Every message is stored in the admin inbox."
      />

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              <h2 className="text-lg font-bold tracking-[-0.015em] text-ink">What happens after you submit</h2>
              <ol className="mt-4 space-y-3.5">
                {[
                  { icon: MessageSquareText, title: 'Stored in the inbox', text: 'Your message is saved with status NEW in the PostgreSQL-backed admin dashboard.' },
                  { icon: Mail, title: 'Email notification', text: emailConfigured ? 'A notification email is sent to the site owner with your address as reply-to.' : 'Email delivery is not configured on this server yet — the message is still saved and read in the admin inbox.' },
                  { icon: Clock, title: 'Reply by email', text: 'Replies go to the address you enter in the form. Keep it valid.' },
                ].map((s) => (
                  <li key={s.title} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                      <s.icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">{s.title}</p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              <h2 className="text-lg font-bold tracking-[-0.015em] text-ink">Direct links</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a href={`https://github.com/${settings.github_username}`} target="_blank" rel="noreferrer" className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas/60 px-3.5 py-3 transition-colors hover:border-line-strong hover:bg-white">
                    <span className="inline-flex items-center gap-2.5 font-medium text-ink-soft">
                      <GithubIcon className="size-4" /> github.com/{settings.github_username}
                    </span>
                    <ArrowUpRight className="size-4 text-faint group-hover:text-brand-600" />
                  </a>
                </li>
                {settings.contact_email ? (
                  <li>
                    <a href={`mailto:${settings.contact_email}`} className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas/60 px-3.5 py-3 transition-colors hover:border-line-strong hover:bg-white">
                      <span className="inline-flex items-center gap-2.5 font-medium text-ink-soft">
                        <Mail className="size-4" /> {settings.contact_email}
                      </span>
                      <ArrowUpRight className="size-4 text-faint group-hover:text-brand-600" />
                    </a>
                  </li>
                ) : null}
                {settings.location ? (
                  <li className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas/60 px-3.5 py-3 font-medium text-ink-soft">
                    <MapPin className="size-4" /> {settings.location}
                  </li>
                ) : null}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-muted">{settings.contact_intro}</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
