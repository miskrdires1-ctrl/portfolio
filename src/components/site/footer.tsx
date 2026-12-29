import Link from 'next/link';
import { ArrowUp, Mail } from 'lucide-react';
import { GithubIcon } from '@/components/site/github-icon';
import { LinkedInIcon } from '@/components/site/linkedin-icon';
import { Monogram } from '@/components/site/monogram';
import type { SiteSettings } from '@/lib/settings';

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

const FOOTER_LINKS = [
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Service' },
  { href: '/sitemap.xml', label: 'Sitemap' },
];

export function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const socials: { href: string; label: string; icon: React.ReactNode }[] = [];
  if (settings.github_username) {
    socials.push({
      href: `https://github.com/${settings.github_username}`,
      label: 'GitHub',
      icon: <GithubIcon className="size-[17px]" />,
    });
  }
  if (settings.linkedin_url) socials.push({ href: settings.linkedin_url, label: 'LinkedIn', icon: <LinkedInIcon className="size-[16px]" /> });
  if (settings.contact_email) {
    socials.push({ href: `mailto:${settings.contact_email}`, label: 'Email', icon: <Mail className="size-[17px]" /> });
  }
  if (settings.telegram_url) socials.push({ href: settings.telegram_url, label: 'Telegram', icon: <TelegramIcon className="size-[17px]" /> });
  if (settings.twitter_url) socials.push({ href: settings.twitter_url, label: 'X', icon: <XIcon className="size-[15px]" /> });
  if (settings.youtube_url) socials.push({ href: settings.youtube_url, label: 'YouTube', icon: <YouTubeIcon className="size-[17px]" /> });

  return (
    <footer className="relative border-t border-site-line text-site-ink">
      <div className="mx-auto flex max-w-[1334px] flex-col gap-5 px-5 py-6 sm:px-8 lg:px-[52px]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-5">
            <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label={`${settings.display_name} — home`}>
              <Monogram className="h-[21px] w-auto shrink-0 text-site-ink" />
              <span className="text-[15px] font-bold tracking-[-0.01em] text-site-ink">{settings.display_name}</span>
            </Link>
            <p className="text-xs leading-relaxed text-site-muted">
              © {year} {settings.display_name}. All rights reserved.
              <span className="mx-1.5 text-site-line" aria-hidden="true">·</span>
              Built with Next.js
              <span className="mx-1.5 text-site-line" aria-hidden="true">·</span>
              Deployed on Vercel
            </p>
          </div>

          <div className="flex items-center gap-2">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                aria-label={s.label}
                title={s.label}
                className="grid size-9 place-items-center rounded-full border border-site-line bg-site-panel text-site-ink2 transition-all hover:-translate-y-0.5 hover:border-site-accent hover:text-site-accent"
              >
                {s.icon}
              </a>
            ))}
            <a
              href="#top"
              aria-label="Back to top"
              title="Back to top"
              className="ml-1 grid size-9 place-items-center rounded-full border border-site-accent/40 bg-site-accent-soft text-site-accent transition-all hover:-translate-y-0.5 hover:bg-site-accent-deep hover:text-site-accent-ink"
            >
              <ArrowUp className="size-4" />
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-site-line2 pt-4 text-xs text-site-ink2 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {FOOTER_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="transition-colors hover:text-site-accent">
                {l.label}
              </Link>
            ))}
          </nav>
          <p className="text-site-muted">Full-stack web platforms, Android apps and integrated digital systems.</p>
        </div>
      </div>
    </footer>
  );
}
