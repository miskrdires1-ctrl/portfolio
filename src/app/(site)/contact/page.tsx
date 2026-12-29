import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { CONTAINER, PageHero } from '@/components/site/section';
import { Reveal } from '@/components/site/reveal';
import { ContactForm } from '@/components/site/contact-form';
import { CopyEmailButton } from '@/components/site/copy-email-button';
import { GithubIcon } from '@/components/site/github-icon';
import { LinkedInIcon } from '@/components/site/linkedin-icon';
import { getSettings } from '@/lib/settings';
import { prisma } from '@/lib/prisma';
import { ogImage } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact — tell me what you want to build',
  description: 'Send a message through a working contact form — validated on the client and the server, spam protected and delivered to the admin inbox.',
  alternates: { canonical: '/contact' },
  openGraph: { images: [ogImage], title: 'Contact — tell me what you want to build', url: '/contact' },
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

  const links: { key: string; href: string; label: string; icon: React.ReactNode; external?: boolean }[] = [];
  if (settings.github_username) {
    links.push({
      key: 'github',
      href: `https://github.com/${settings.github_username}`,
      label: `github.com/${settings.github_username}`,
      icon: <GithubIcon className="size-4 text-site-accent" />,
      external: true,
    });
  }
  if (settings.linkedin_url) {
    links.push({
      key: 'linkedin',
      href: settings.linkedin_url,
      label: settings.linkedin_url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''),
      icon: <LinkedInIcon className="size-4 text-site-accent" />,
      external: true,
    });
  }
  if (settings.contact_email) {
    links.push({ key: 'email', href: `mailto:${settings.contact_email}`, label: settings.contact_email, icon: <span className="w-4 font-mono text-[13px] text-site-accent">@</span> });
  }
  if (settings.phone) {
    links.push({ key: 'phone', href: `tel:${settings.phone.replace(/[^+\d]/g, '')}`, label: settings.phone, icon: <span className="w-4 font-mono text-[13px] text-site-accent">#</span> });
  }

  return (
    <div className="pf-ivory min-h-[calc(100vh-72px)] lg:min-h-[calc(100vh-92px)]">
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Tell me what you want to <span className="italic text-site-accent-2">build.</span>
          </>
        }
        description="A working contact form: validated in the browser for fast feedback and again on the server, protected by a honeypot, a time trap and per-connection rate limits. Every message is stored in the admin inbox."
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px] text-site-ink2">
          {settings.contact_email ? (
            <span className="inline-flex flex-wrap items-center gap-2">
              <a href={`mailto:${settings.contact_email}`} className="font-medium text-site-accent underline decoration-site-accent/40 underline-offset-4 hover:text-site-ink">
                {settings.contact_email}
              </a>
              <CopyEmailButton email={settings.contact_email} variant="panel" className="h-8 rounded-full px-3 text-xs" />
            </span>
          ) : null}
          {settings.phone ? <span>{settings.phone}</span> : null}
          {settings.location ? <span>{settings.location}</span> : null}
        </div>
      </PageHero>

      <section className={`${CONTAINER} pb-16 pt-12 sm:pb-20 sm:pt-16`}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-12 lg:col-span-5">
            <Reveal>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">What happens after you submit</h2>
              <ol className="mt-5 border-t border-site-line">
                {[
                  { title: 'Stored in the inbox', text: 'Your message is saved with status NEW in the PostgreSQL-backed admin dashboard.' },
                  { title: 'Email notification', text: emailConfigured ? 'A notification email is sent to the site owner with your address as reply-to.' : 'Email delivery is not configured on this server yet — the message is still saved and read in the admin inbox.' },
                  { title: 'Reply by email', text: 'Replies go to the address you enter in the form. Keep it valid.' },
                ].map((s, i) => (
                  <li key={s.title} className="flex items-start gap-5 border-b border-site-line2 py-4">
                    <span className="mt-0.5 shrink-0 font-mono text-[11.5px] text-site-accent">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <p className="text-[15px] font-semibold text-site-ink">{s.title}</p>
                      <p className="mt-1 text-[13.5px] leading-[1.65] text-site-ink2">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal delay={0.06}>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-muted">Direct links</h2>
              <ul className="mt-4 border-t border-site-line">
                {links.map((l) => (
                  <li key={l.key} className="border-b border-site-line2">
                    <a
                      href={l.href}
                      {...(l.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                      className="group flex items-center justify-between gap-3 py-3.5 text-[14.5px] font-medium text-site-ink2 transition-colors hover:text-site-ink"
                    >
                      <span className="inline-flex min-w-0 items-center gap-3">
                        {l.icon}
                        <span className="truncate">{l.label}</span>
                      </span>
                      <ArrowUpRight className="size-4 shrink-0 text-site-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-site-accent" aria-hidden="true" />
                    </a>
                  </li>
                ))}
                {settings.location ? (
                  <li className="flex items-center justify-between gap-3 py-3.5 text-[14.5px] text-site-ink2">
                    <span className="inline-flex items-center gap-3">
                      <span className="w-4 font-mono text-[13px] text-site-accent">~</span>
                      {settings.location}
                    </span>
                  </li>
                ) : null}
              </ul>
              {settings.contact_intro ? <p className="mt-4 text-[13px] leading-relaxed text-site-muted">{settings.contact_intro}</p> : null}
            </Reveal>
          </div>

          <Reveal className="lg:col-span-7" delay={0.08}>
            <ContactForm tone="ivory" />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
