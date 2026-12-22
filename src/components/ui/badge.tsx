import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'border-line bg-white text-ink-soft',
        brand: 'border-brand-100 bg-brand-50 text-brand-700',
        positive: 'border-positive-500/20 bg-positive-50 text-positive-700',
        warn: 'border-amber-500/25 bg-warn-50 text-warn-600',
        danger: 'border-danger-500/20 bg-danger-50 text-danger-600',
        dark: 'border-white/15 bg-white/10 text-white',
        outline: 'border-line-strong bg-transparent text-muted',
        accent: 'border-site-accent/30 bg-site-accent-soft text-site-accent',
        panel: 'border-site-line bg-site-panel2 text-site-ink2',
        siteLive: 'border-site-accent/35 bg-site-accent-soft text-site-accent',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
