import Link from 'next/link';
import { Lock, ArrowUpRight } from 'lucide-react';
import { GithubIcon } from '@/components/site/github-icon';

type FooterLink = { href: string; label: string; external?: boolean };

export function Footer({
  username,
  contactEmail,
  liveApps,
}: {
  username: string;
  contactEmail: string;
  liveApps: { title: string; url: string }[];
}) {
  const year = new Date().getFullYear();
  const explore: FooterLink[] = [
    { href: '/projects', label: 'Projects' },
    { href: '/android', label: 'Android Apps' },
    { href: '/skills', label: 'Skills' },
    { href: '/experience', label: 'Experience' },
    { href: '/certificates', label: 'Certificates' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <footer className="mt-24 bg-navy-950 text-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-[10px] bg-gradient-to-br from-brand-500 to-brand-700 text-[15px] font-bold text-white">M</span>
              <span className="text-[15px] font-bold tracking-[-0.01em]">miskrdires1-ctrl</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
              School, hospitality and business software — web apps, APIs and Android APKs. Everything on this site links to a
              public repository, a release or a deployed application.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href={`https://github.com/${username}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 text-[13px] font-medium text-white/90 transition-colors hover:border-white/35 hover:bg-white/10"
              >
                <GithubIcon className="size-4" /> GitHub profile
              </a>
              {contactEmail ? (
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 text-[13px] font-medium text-white/90 transition-colors hover:border-white/35 hover:bg-white/10"
                >
                  {contactEmail}
                </a>
              ) : null}
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Explore</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 md:grid-cols-1">
              {explore.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-white/70 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Live applications</p>
            <ul className="mt-4 space-y-2.5">
              {liveApps.map((app) => (
                <li key={app.url}>
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white/80 transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
                  >
                    <span className="truncate">{app.title}</span>
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-emerald-300">
                      <span className="size-1.5 rounded-full bg-emerald-400" /> Open <ArrowUpRight className="size-3.5" />
                    </span>
                  </a>
                </li>
              ))}
              {liveApps.length === 0 ? <li className="text-sm text-white/50">No live links published yet.</li> : null}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center">
          <p>© {year} miskrdires1-ctrl. Built with Next.js, Prisma, PostgreSQL and Tailwind CSS.</p>
          <Link href="/admin" className="inline-flex items-center gap-1.5 text-white/55 transition-colors hover:text-white">
            <Lock className="size-3.5" /> Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
