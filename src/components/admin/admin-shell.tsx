'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import {
  Award,
  Briefcase,
  ExternalLink,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Smartphone,
  Wrench,
  X,
} from 'lucide-react';
import { logoutAction } from '@/app/admin/actions';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/apks', label: 'APK Library', icon: Smartphone },
  { href: '/admin/certificates', label: 'Certificates', icon: Award },
  { href: '/admin/experience', label: 'Experience', icon: Briefcase },
  { href: '/admin/skills', label: 'Skills', icon: Wrench },
  { href: '/admin/messages', label: 'Messages', icon: Inbox },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminShell({
  admin,
  unread,
  children,
}: {
  admin: { name: string; email: string };
  unread: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (item: (typeof NAV)[number]) => (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`));

  const navList = (
    <nav className="space-y-1" aria-label="Admin">
      {NAV.map((item) => {
        const active = isActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              active ? 'bg-white/12 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]' : 'text-white/60 hover:bg-white/[0.06] hover:text-white',
            )}
          >
            <item.icon className={cn('size-4.5', active ? 'text-brand-300' : 'text-white/45')} />
            <span className="flex-1">{item.label}</span>
            {item.href === '/admin/messages' && unread > 0 ? (
              <span className="tabular rounded-full bg-brand-500 px-2 py-0.5 text-[11px] font-semibold text-white">{unread}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  const accountCard = (
    <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.05] p-3">
      <p className="truncate text-sm font-semibold text-white">{admin.name}</p>
      <p className="truncate text-xs text-white/50">{admin.email}</p>
      <form action={logoutAction} className="mt-3">
        <button type="submit" className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 text-xs font-semibold text-white/80 transition-colors hover:border-white/35 hover:bg-white/10 hover:text-white">
          <LogOut className="size-3.5" /> Sign out
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-navy-950 p-4 text-white lg:flex">
        <Link href="/admin" className="flex items-center gap-2.5 px-2 py-2">
          <span className="grid size-9 place-items-center rounded-[10px] bg-gradient-to-br from-brand-500 to-brand-700 text-[15px] font-bold text-white">M</span>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-bold">Admin console</span>
            <span className="mt-1 text-[11px] text-white/45">miskrdires1-ctrl</span>
          </span>
        </Link>
        <div className="mt-5 flex-1 overflow-y-auto">{navList}</div>
        {accountCard}
      </aside>

      <div className="min-w-0 flex-1">
        {/* Top bar */}
        <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? 'Close admin menu' : 'Open admin menu'}
                aria-expanded={open}
                className="grid size-9 place-items-center rounded-lg border border-line bg-white text-ink lg:hidden"
              >
                {open ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
              </button>
              <span className="text-sm font-semibold text-ink lg:hidden">Admin</span>
              <span className="hidden text-sm text-muted lg:block">
                Signed in as <span className="font-semibold text-ink">{admin.name}</span>
                {unread > 0 ? (
                  <Link href="/admin/messages" className="ml-3 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 hover:bg-brand-100">
                    {unread} unread message{unread === 1 ? '' : 's'}
                  </Link>
                ) : null}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/" target="_blank" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink-soft transition-colors hover:border-line-strong hover:text-ink">
                <ExternalLink className="size-3.5" /> View site
              </Link>
            </div>
          </div>
          {open ? (
            <div className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-line bg-navy-950 p-3 lg:hidden">
              {navList}
              {accountCard}
            </div>
          ) : null}
        </header>

        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </div>
    </div>
  );
}
