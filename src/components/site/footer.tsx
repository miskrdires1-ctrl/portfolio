import Link from 'next/link';
import { ArrowUpRight, Lock, Mail, MapPin, Phone, Rocket } from 'lucide-react';
import { GithubIcon } from '@/components/site/github-icon';
import { CopyEmailButton } from '@/components/site/copy-email-button';
import type { SiteSettings } from '@/lib/settings';

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M11.94 0A12 12 0 1 0 24 12 12 12 0 0 0 11.94 0zm5.89 8.16-1.97 9.3c-.15.66-.54.82-1.09.51l-3-2.21-1.45 1.4a.76.76 0 0 1-.6.29l.21-3.05 5.56-5.02c.24-.21-.05-.33-.37-.12l-6.87 4.33-2.96-.93c-.64-.2-.66-.64.14-.95l11.56-4.46c.53-.19 1 .13.84.91z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.6l5.24 6.93 6.06-6.93zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41z" />
    </svg>
  );
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
    </svg>
  );
}

export function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const socials: { href: string; label: string; icon: React.ReactNode }[] = [];
  if (settings.github_username) {
    socials.push({
      href: `https://github.com/${settings.github_username}`,
      label: 'GitHub',
      icon: <GithubIcon className="size-[18px]" />,
    });
  }
  if (settings.contact_email) {
    socials.push({ href: `mailto:${settings.contact_email}`, label: 'Email', icon: <Mail className="size-[18px]" /> });
  }
  if (settings.linkedin_url) socials.push({ href: settings.linkedin_url, label: 'LinkedIn', icon: <LinkedInIcon className="size-[18px]" /> });
  if (settings.telegram_url) socials.push({ href: settings.telegram_url, label: 'Telegram', icon: <TelegramIcon className="size-[18px]" /> });
  if (settings.twitter_url) socials.push({ href: settings.twitter_url, label: 'X', icon: <XIcon className="size-[17px]" /> });
  if (settings.youtube_url) socials.push({ href: settings.youtube_url, label: 'YouTube', icon: <YouTubeIcon className="size-[18px]" /> });

  const contactRows = [
    settings.contact_email ? { icon: <Mail className="size-4" />, label: settings.contact_email, href: `mailto:${settings.contact_email}` } : null,
    settings.phone ? { icon: <Phone className="size-4" />, label: settings.phone, href: `tel:${settings.phone.replace(/[^+\d]/g, '')}` } : null,
    settings.location ? { icon: <MapPin className="size-4" />, label: settings.location, href: null } : null,
  ].filter(Boolean) as { icon: React.ReactNode; label: string; href: string | null }[];

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-site-line bg-site-soft text-site-ink">
      <div className="site-glow pointer-events-none absolute inset-x-0 -top-40 mx-auto h-96 max-w-3xl rounded-full opacity-70 blur-2xl" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1240px] px-4 pb-8 pt-16 sm:px-6 sm:pt-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <span className="grid size-12 place-items-center rounded-2xl border border-site-accent/30 bg-site-accent-soft text-site-accent">
            <Rocket className="size-5" />
          </span>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">Have a project in mind?</p>
          <h2 className="site-heading mt-3 text-[34px] leading-[1.1] sm:text-[44px]">
            Let&apos;s Work <span className="italic text-site-accent">Together</span>
          </h2>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-site-ink2">
            {settings.contact_intro}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/contact"
              className="btn-sheen inline-flex h-12 items-center gap-2 rounded-full bg-site-accent px-7 text-[15px] font-semibold text-site-accent-ink shadow-[0_16px_36px_-18px_var(--site-glow-strong)] transition-all hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.97]"
            >
              Contact Me <ArrowUpRight className="size-4" />
            </Link>
            {settings.contact_email ? (
              <>
                <CopyEmailButton email={settings.contact_email} variant="panel" className="h-12 px-5 text-[14px]" />
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-site-line bg-site-panel px-6 text-[15px] font-semibold text-site-ink transition-all hover:-translate-y-0.5 hover:border-site-accent/60 active:scale-[0.97]"
                >
                  <Mail className="size-4 text-site-accent" /> {settings.contact_email}
                </a>
              </>
            ) : null}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-6 border-t border-site-line pt-8 lg:flex-row">
          <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm text-site-ink2">
            {contactRows.map((row) => (
              <li key={row.label} className="inline-flex items-center gap-2">
                <span className="text-site-accent">{row.icon}</span>
                {row.href ? (
                  <a href={row.href} className="transition-colors hover:text-site-ink">
                    {row.label}
                  </a>
                ) : (
                  <span>{row.label}</span>
                )}
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2.5">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                aria-label={s.label}
                title={s.label}
                className="grid size-10 place-items-center rounded-full border border-site-line bg-site-panel text-site-ink2 transition-all hover:-translate-y-0.5 hover:border-site-accent hover:text-site-accent"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="relative border-t border-site-line">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-site-muted sm:flex-row sm:px-6">
          <p>
            © {year} {settings.display_name}. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-2 font-medium tracking-[0.08em] text-site-ink2">
            Innovate <span className="size-1 rounded-full bg-site-accent" /> Build <span className="size-1 rounded-full bg-site-accent" /> Inspire
          </p>
          <Link href="/admin" className="inline-flex items-center gap-1.5 text-site-muted transition-colors hover:text-site-ink">
            <Lock className="size-3" /> Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
