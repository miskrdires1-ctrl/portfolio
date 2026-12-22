'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight, Download } from 'lucide-react';
import { ThemeToggle } from '@/components/site/theme-toggle';
import { CopyEmailButton } from '@/components/site/copy-email-button';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/android', label: 'Android Apps' },
  { href: '/skills', label: 'Skills' },
  { href: '/experience', label: 'Experience' },
  { href: '/certificates', label: 'Certificates' },
  { href: '/contact', label: 'Contact' },
];

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Navbar({
  displayName,
  roleTitle,
  cvHref,
  contactEmail,
}: {
  displayName: string;
  roleTitle: string;
  cvHref: string;
  contactEmail?: string | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const externalCv = /^https?:\/\//i.test(cvHref);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-site-line/70 bg-site-bg/70 backdrop-blur-xl">
      <div className="mx-auto flex h-[70px] max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label={`${displayName} — home`}>
          <span className="grid size-10 place-items-center rounded-xl bg-site-accent text-[15px] font-bold tracking-[-0.02em] text-site-accent-ink shadow-[0_10px_24px_-10px_var(--site-glow-strong)] transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105 group-active:scale-95">
            {initialsOf(displayName)}
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-[-0.01em] text-site-ink">{displayName}</span>
            <span className="mt-1 hidden text-[10.5px] font-medium uppercase tracking-[0.14em] text-site-muted md:block">{roleTitle}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors',
                  active ? 'text-site-accent' : 'text-site-ink2 hover:text-site-ink',
                )}
              >
                {item.label}
                {active ? <span className="absolute inset-x-3 -bottom-[19px] h-[2px] rounded-full bg-site-accent shadow-[0_0_12px_var(--site-glow-strong)]" /> : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {contactEmail ? <CopyEmailButton email={contactEmail} variant="icon" className="hidden sm:grid" /> : null}
          <ThemeToggle />
          <a
            href={cvHref}
            {...(externalCv ? { target: '_blank', rel: 'noreferrer' } : { download: '' })}
            className="hidden h-9 items-center gap-1.5 rounded-full border border-site-accent/50 px-3.5 text-[13px] font-semibold text-site-accent transition-colors hover:border-site-accent hover:bg-site-accent-soft sm:inline-flex"
          >
            <Download className="size-3.5" /> Download CV
          </a>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full border border-site-line bg-site-panel text-site-ink xl:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-site-line bg-site-panel xl:hidden">
          <nav className="mx-auto grid max-w-[1240px] grid-cols-2 gap-1 px-4 py-3 sm:px-6" aria-label="Mobile">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                className={cn(
                  'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive(pathname, item.href) ? 'bg-site-accent-soft text-site-accent' : 'text-site-ink2 hover:bg-site-panel2 hover:text-site-ink',
                )}
              >
                {item.label}
              </Link>
            ))}
            <a
              href={cvHref}
              {...(externalCv ? { target: '_blank', rel: 'noreferrer' } : { download: '' })}
              className="col-span-2 mt-1 inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-site-accent/50 text-sm font-semibold text-site-accent active:scale-[0.98]"
            >
              <Download className="size-4" /> Download CV
            </a>
            {contactEmail ? (
              <CopyEmailButton email={contactEmail} variant="panel" className="col-span-2 h-10 w-full active:scale-[0.98]" />
            ) : null}
            <Link
              href="/contact"
              className="col-span-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-site-accent text-sm font-semibold text-site-accent-ink"
            >
              Contact Me <ArrowUpRight className="size-4" />
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
