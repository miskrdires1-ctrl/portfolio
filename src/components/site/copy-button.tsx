'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyText } from '@/lib/clipboard';
import { cn } from '@/lib/utils';

export function CopyButton({ value, label = 'Copy', className }: { value: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  async function copy() {
    const ok = await copyText(value);
    setFailed(!ok);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        'inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-site-line bg-site-panel2 px-2 text-[11px] font-medium text-site-ink2 transition-colors hover:border-site-accent/50 hover:text-site-ink',
        className,
      )}
      aria-label={copied ? 'Copied' : failed ? 'Copy failed' : label}
      title={failed ? 'Clipboard blocked — select and copy manually' : undefined}
    >
      {copied ? <Check className="size-3.5 text-site-accent" /> : failed ? <Copy className="size-3.5 text-amber-300" /> : <Copy className="size-3.5" />}
      {copied ? 'Copied' : failed ? 'Copy failed' : label}
    </button>
  );
}
