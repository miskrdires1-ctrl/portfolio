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
  { href: '/certificates', label: 'Certificates' },
  { href: '/android', label: 'Apps' },
  { href: '/experience', label: 'Experience' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 62 42" width="48" height="33" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4 38V5l11.5 19L27 5v33"
        stroke="currentColor"
        strokeWidth="6.4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M36.5 38V5h7.5c9.2 0 14 6 14 16.5S53.2 38 44 38h-7.5Z"
        stroke="currentColor"
        strokeWidth="6.4"
        strokeLinejoin="miter"
      />
    </svg>
  );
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

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prevOverflow = document.body.style.overflow;
    root.dataset.navOpen = 'true';
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      delete root.dataset.navOpen;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-[#1c1b19]/10 bg-[#f7f4ee]/92 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1334px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-[92px] lg:px-[52px]">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={`${displayName} — home`}>
          <Monogram className="h-[30px] w-auto shrink-0 text-[#141518] sm:h-[33px]" />
          <span className="flex flex-col leading-none">
            <span className="text-[17px] font-bold tracking-[-0.01em] text-[#18191b] sm:text-[19px]">{displayName}</span>
            <span className="mt-[5px] hidden whitespace-nowrap text-[12.5px] font-normal text-[#7a756c] sm:block">
              {roleTitle}
            </span>
          </span>
        </Link>

        <nav className="hidden h-full items-center gap-5 xl:gap-8 lg:flex" aria-label="Main">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-full items-center whitespace-nowrap text-[14px] font-medium transition-colors xl:text-[14.5px]',
                  active ? 'font-semibold text-[#141518]' : 'text-[#2b2b2e] hover:text-[#141518]',
                )}
              >
                <span className="relative">
                  {item.label}
                  {active ? (
                    <span
                      className="absolute -bottom-[9px] left-1/2 h-[3px] w-9 -translate-x-1/2 rounded-full bg-[#c9a97f]"
                      aria-hidden="true"
                    />
                  ) : null}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={cvHref}
            {...(externalCv ? { target: '_blank', rel: 'noreferrer' } : { download: '' })}
            className="hidden h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#141518] px-5 text-[13.5px] font-semibold text-white shadow-[0_14px_30px_-16px_rgba(20,21,24,0.8)] transition-all duration-150 hover:bg-black active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a27e55] sm:inline-flex"
          >
            <Download className="size-4" aria-hidden="true" /> Download CV
          </a>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-[#1c1b19]/15 text-[#18191b] transition-colors hover:border-[#1c1b19]/40 lg:hidden"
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
        <div id="mobile-nav" className="border-t border-[#1c1b19]/10 bg-[#f7f4ee] lg:hidden">
          <nav className="mx-auto grid max-h-[calc(100dvh-72px)] max-w-[1334px] overflow-y-auto px-5 py-4 sm:px-8" aria-label="Mobile">
            <ul className="divide-y divide-[#1c1b19]/10">
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center justify-between py-3.5 text-[17px] font-medium transition-colors',
                        active ? 'font-semibold text-[#a27e55]' : 'text-[#1c1b19] hover:text-[#a27e55]',
                      )}
                    >
                      {item.label}
                      <ArrowRight className={cn('size-4', active ? 'text-[#c9a97f]' : 'text-[#9d968a]')} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 grid gap-2">
              <a
                href={cvHref}
                {...(externalCv ? { target: '_blank', rel: 'noreferrer' } : { download: '' })}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#141518] text-sm font-semibold text-white active:scale-[0.98]"
              >
                <Download className="size-4" aria-hidden="true" /> Download CV
              </a>
              {contactEmail ? (
                <CopyEmailButton
                  email={contactEmail}
                  variant="panel"
                  className="h-11 w-full rounded-full border-[#d9cfbd] bg-transparent text-[13px] text-[#3a3833] hover:border-[#a27e55] hover:bg-[#efe8db] active:scale-[0.98]"
                />
              ) : null}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
