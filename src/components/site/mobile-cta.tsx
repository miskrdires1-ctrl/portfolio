'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { CopyEmailButton } from '@/components/site/copy-email-button';

export function MobileCta({ email }: { email: string | null | undefined }) {
  const pathname = usePathname();
  if (pathname.startsWith('/contact')) return null;
  return (
    <div className="pf-mobile-cta pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 md:hidden [[data-nav-open=true]_&]:hidden">
      <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-site-line bg-site-panel/90 p-1.5 shadow-site backdrop-blur-xl">
        {email ? (
          <CopyEmailButton email={email} variant="panel" label="Copy email" className="h-10 rounded-full px-4 text-[13px]" />
        ) : null}
        <Link
          href="/contact"
          className="btn-sheen bg-gradient-accent inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-[13px] font-semibold text-site-accent-ink shadow-[0_14px_30px_-16px_var(--site-glow-strong)] transition-all duration-150 active:scale-[0.96]"
        >
          Let’s talk <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
