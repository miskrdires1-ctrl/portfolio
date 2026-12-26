'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { copyText } from '@/lib/clipboard';
import { cn } from '@/lib/utils';

export function CopyEmailButton({
  email,
  variant = 'panel',
  className,
  label = 'Copy email',
}: {
  email: string;
  variant?: 'panel' | 'icon' | 'accent' | 'address';
  className?: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  async function onClick() {
    const ok = await copyText(email);
    setFailed(!ok);
    if (ok) setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, 2000);
  }

  const base =
    'group inline-flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-accent disabled:opacity-60';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={copied ? `${email} copied to clipboard` : `Copy email address ${email}`}
      title={failed ? 'Copy failed — select the address manually' : `Copy ${email}`}
      className={cn(
        base,
        variant === 'icon' &&
          'grid size-9 place-items-center rounded-full border border-site-line bg-site-panel text-site-ink2 hover:border-site-accent/60 hover:text-site-accent',
        variant === 'panel' &&
          'h-10 rounded-full border border-site-line bg-site-panel px-4 text-sm font-semibold text-site-ink hover:border-site-accent/60 hover:bg-site-panel2',
        variant === 'accent' &&
          'btn-sheen bg-gradient-accent h-11 rounded-full px-5 text-sm font-semibold text-site-accent-ink shadow-[0_16px_36px_-18px_rgba(157, 178, 208,0.6)] hover:brightness-110',
        variant === 'address' &&
          'group w-full justify-between gap-3 rounded-xl border border-site-line bg-site-panel px-3.5 py-3 text-sm font-medium text-site-ink2 hover:border-site-accent/50',
        className,
      )}
    >
      {variant === 'icon' ? (
        copied ? <Check className="size-4 text-site-accent" /> : failed ? <Copy className="size-4 text-amber-300" /> : <Copy className="size-4" />
      ) : variant === 'address' ? (
        <>
          <span className="inline-flex min-w-0 items-center gap-2.5">
            <Mail className="size-4 shrink-0 text-site-accent" />
            <span className="truncate">{copied ? 'Copied to clipboard' : email}</span>
          </span>
          {copied ? <Check className="size-4 shrink-0 text-site-accent" /> : <Copy className="size-4 shrink-0 text-site-muted transition-colors group-hover:text-site-accent" />}
        </>
      ) : (
        <>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          <span aria-live="polite">{copied ? 'Copied!' : failed ? 'Copy failed' : label}</span>
        </>
      )}
    </button>
  );
}
