'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, Download, Menu, X } from 'lucide-react';
import { CopyEmailButton } from '@/components/site/copy-email-button';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/projects', label: 'Work' },
  { href: '/android', label: 'Android' },
  { href: '/certificates', label: 'Certificates' },
  { href: '/experience', label: 'Experience' },
  { href: '/about', label: 'About' },
];

function isActive(pathname: string, href: string) {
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
    <header className="sticky top-0 z-50 border-b border-site-line bg-site-bg/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={`${displayName} — home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" width={28} height={27} className="h-7 w-auto shrink-0" />
          <span className="flex flex-col leading-none">
            <span className="text-[15.5px] font-semibold tracking-[-0.01em] text-site-ink">{displayName}</span>
            <span className="mt-[5px] hidden text-[11px] font-normal text-site-muted sm:block">{roleTitle}</span>
          </span>
        </Link>

        <nav className="hidden h-full items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-full items-center whitespace-nowrap px-3.5 text-[14px] font-medium transition-colors',
                  active ? 'text-site-ink' : 'text-site-ink2 hover:text-site-ink',
                )}
              >
                {item.label}
                {active ? <span className="absolute inset-x-3.5 bottom-0 h-[2px] bg-site-accent" aria-hidden="true" /> : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/contact"
            className={cn(
              'hidden h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-accent px-5 text-[13.5px] font-semibold text-site-accent-ink transition-all duration-150 hover:brightness-110 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-accent-2 sm:inline-flex',
              isActive(pathname, '/contact') && 'ring-2 ring-site-accent-2/50 ring-offset-2 ring-offset-site-bg',
            )}
          >
            Hire Me <ArrowRight className="size-3.5" />
          </Link>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-site-line text-site-ink transition-colors hover:border-site-accent/60 lg:hidden"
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
        <div id="mobile-nav" className="border-t border-site-line bg-site-bg lg:hidden">
          <nav className="mx-auto max-w-[1240px] px-4 py-4 sm:px-6" aria-label="Mobile">
            <ul className="divide-y divide-site-line2">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                    className={cn(
                      'flex items-center justify-between py-3.5 text-[17px] font-medium transition-colors',
                      isActive(pathname, item.href) ? 'text-site-accent-2' : 'text-site-ink hover:text-site-accent-2',
                    )}
                  >
                    {item.label}
                    <ArrowRight className="size-4 text-site-muted" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-2">
              <Link
                href="/contact"
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-gradient-accent text-sm font-semibold text-site-accent-ink active:scale-[0.98]"
              >
                Hire Me <ArrowRight className="size-4" />
              </Link>
              <div className="grid grid-cols-2 gap-2">
                {contactEmail ? <CopyEmailButton email={contactEmail} variant="panel" className="h-11 w-full rounded-full text-[13px] active:scale-[0.98]" /> : null}
                <a
                  href={cvHref}
                  {...(externalCv ? { target: '_blank', rel: 'noreferrer' } : { download: '' })}
                  className={cn(
                    'inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-site-line text-[13px] font-medium text-site-ink2 transition-colors hover:border-site-accent/60 hover:text-site-ink active:scale-[0.98]',
                    !contactEmail && 'col-span-2',
                  )}
                >
                  <Download className="size-4" /> Download CV
                </a>
              </div>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
