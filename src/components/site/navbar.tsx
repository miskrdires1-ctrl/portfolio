'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Projects' },
  { href: '/android', label: 'Android Apps' },
  { href: '/skills', label: 'Skills' },
  { href: '/experience', label: 'Experience' },
  { href: '/certificates', label: 'Certificates' },
  { href: '/about', label: 'About' },
];

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5" aria-label="miskrdires1-ctrl — home">
          <span className="grid size-9 place-items-center rounded-[10px] bg-gradient-to-br from-navy-900 to-brand-700 text-[15px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(10,102,194,0.9)]">
            M
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-bold tracking-[-0.01em] text-ink">miskrdires1-ctrl</span>
            <span className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Portfolio</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors',
                  active ? 'text-ink' : 'text-muted hover:bg-ink/[0.04] hover:text-ink',
                )}
              >
                {item.label}
                {active ? <span className="absolute inset-x-3 -bottom-[17px] h-[2px] rounded-full bg-brand-600" /> : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/contact"
            className={cn(
              'hidden h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13.5px] font-semibold transition-colors sm:inline-flex',
              pathname === '/contact' ? 'bg-navy-900 text-white' : 'bg-brand-600 text-white hover:bg-brand-700',
            )}
          >
            Contact
            <ArrowUpRight className="size-4" />
          </Link>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg border border-line bg-white text-ink lg:hidden"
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
        <div id="mobile-nav" className="border-t border-line bg-white lg:hidden">
          <nav className="mx-auto grid max-w-6xl grid-cols-2 gap-1 px-4 py-3 sm:px-6" aria-label="Mobile">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                className={cn(
                  'rounded-lg px-3 py-2.5 text-sm font-medium',
                  isActive(pathname, item.href) ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-ink/5',
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/contact"
              className="col-span-2 mt-1 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-brand-600 text-sm font-semibold text-white"
            >
              Contact <ArrowUpRight className="size-4" />
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
