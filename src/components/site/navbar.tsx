'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, Download, Menu, X } from 'lucide-react';
import { CopyEmailButton } from '@/components/site/copy-email-button';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Projects' },
  { href: '/android', label: 'Android Apps' },
  { href: '/certificates', label: 'Certificates' },
  { href: '/experience', label: 'Experience' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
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
    <header className="sticky top-0 z-50 border-b border-site-line/70 bg-site-bg/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[66px] max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex shrink-0 items-center gap-3" aria-label={`${displayName} — home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.svg"
            alt=""
            width={30}
            height={29}
            className="h-[30px] w-auto shrink-0 drop-shadow-[0_4px_14px_rgba(61,220,151,0.35)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95"
          />
          <span className="flex flex-col leading-none">
            <span className="text-[16px] font-semibold tracking-[-0.01em] text-site-ink">{displayName}</span>
            <span className="mt-[5px] text-[11px] font-normal text-[#9aaba4]">{roleTitle}</span>
          </span>
        </Link>

        <nav className="hidden h-full items-center gap-0.5 lg:flex xl:gap-1" aria-label="Main">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-full items-center whitespace-nowrap px-2.5 text-[13.5px] font-medium transition-colors xl:px-3 xl:text-[14px]',
                  active ? 'text-site-accent' : 'text-[#c3d1cb] hover:text-site-ink',
                )}
              >
                {item.label}
                {active ? (
                  <span className="absolute inset-x-2.5 bottom-[3px] h-[2px] rounded-full bg-gradient-accent shadow-[0_0_12px_var(--site-glow-strong)] xl:inset-x-3" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/contact"
            className="btn-sheen bg-gradient-accent hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold text-site-accent-ink shadow-[0_12px_28px_-14px_rgba(61,220,151,0.6)] transition-all duration-150 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.97] sm:inline-flex"
          >
            Hire Me <ArrowRight className="size-3.5" />
          </Link>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full border border-site-line bg-site-panel text-site-ink lg:hidden"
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
        <div id="mobile-nav" className="border-t border-site-line bg-site-bg/95 backdrop-blur-xl lg:hidden">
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
            {contactEmail ? <CopyEmailButton email={contactEmail} variant="panel" className="col-span-2 mt-1 h-10 w-full active:scale-[0.98]" /> : null}
            <Link
              href="/contact"
              className="btn-sheen bg-gradient-accent col-span-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-full text-sm font-semibold text-site-accent-ink active:scale-[0.98]"
            >
              Hire Me <ArrowRight className="size-4" />
            </Link>
            <a
              href={cvHref}
              {...(externalCv ? { target: '_blank', rel: 'noreferrer' } : { download: '' })}
              className="col-span-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-site-line text-sm font-medium text-site-ink2 active:scale-[0.98]"
            >
              <Download className="size-4" /> Download CV
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
