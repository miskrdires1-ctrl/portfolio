'use client';

import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';

export function SubmitButton({ children, pendingLabel, variant, size, className, ...rest }: ButtonProps & { pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} size={size} className={className} disabled={pending} {...rest}>
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" /> {pendingLabel ?? 'Saving…'}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
