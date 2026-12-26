import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-150 disabled:pointer-events-none disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 active:translate-y-px active:scale-[0.97] [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-brand-600 text-white shadow-[0_10px_24px_-12px_rgba(10,102,194,0.85)] hover:bg-brand-700',
        secondary: 'border border-line bg-white text-ink shadow-[0_1px_2px_rgba(11,27,51,0.05)] hover:border-line-strong hover:bg-brand-50/60',
        ghost: 'text-ink-soft hover:bg-ink/5 hover:text-ink',
        outlineLight: 'border border-white/25 bg-white/5 text-white backdrop-blur hover:border-white/50 hover:bg-white/10',
        positive: 'bg-positive-500 text-white hover:bg-positive-600',
        danger: 'bg-danger-500 text-white hover:bg-danger-600',
        dangerSoft: 'border border-danger-500/25 bg-danger-50 text-danger-600 hover:bg-danger-500 hover:text-white',
        link: 'text-brand-600 underline-offset-4 hover:underline',
        // Public site (dark) variants
        accent:
          'btn-sheen bg-gradient-accent rounded-full text-site-accent-ink shadow-[0_16px_36px_-18px_rgba(157, 178, 208,0.6)] hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-site-accent',
        accentOutline:
          'rounded-full border border-site-line bg-site-panel text-site-ink hover:border-site-accent/60 hover:bg-site-accent-soft hover:text-site-accent focus-visible:outline-site-accent',
        accentSoft:
          'rounded-full bg-site-accent-soft text-site-accent hover:bg-site-accent-deep hover:text-site-accent-ink focus-visible:outline-site-accent',
        panel:
          'border border-site-line bg-site-panel text-site-ink hover:border-site-accent/50 hover:bg-site-panel2 focus-visible:outline-site-accent',
        panelGhost: 'text-site-ink2 hover:bg-site-panel2 hover:text-site-ink focus-visible:outline-site-accent',
      },
      size: {
        sm: 'h-8 px-3 text-[13px]',
        default: 'h-10 px-4',
        lg: 'h-12 px-6 text-[15px]',
        icon: 'size-9',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export function buttonClass(variant?: VariantProps<typeof buttonVariants>['variant'], size?: VariantProps<typeof buttonVariants>['size'], className?: string) {
  return cn(buttonVariants({ variant, size }), className);
}
