'use client';

import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';

export function PendingButton({ children, pendingLabel, variant = 'secondary', size = 'sm', className, ...rest }: ButtonProps & { pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} size={size} className={className} disabled={pending} {...rest}>
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" /> {pendingLabel ?? 'Working…'}
        </>
      ) : (
        children
      )}
    </Button>
  );
}

export function ConfirmButton({ children, confirm, pendingLabel, variant = 'dangerSoft', size = 'sm', className, ...rest }: ButtonProps & { confirm: string; pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button
      {...rest}
      type="submit"
      variant={variant}
      size={size}
      className={className}
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" /> {pendingLabel ?? 'Working…'}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
