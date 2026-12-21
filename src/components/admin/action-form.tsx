'use client';

import { useActionState, useEffect, useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { SubmitButton } from './submit-button';
import type { ActionFn, ActionState } from '@/lib/action-state';
import type { VariantProps } from 'class-variance-authority';
import type { buttonVariants } from '@/components/ui/button';

type Variant = VariantProps<typeof buttonVariants>['variant'];
type Size = VariantProps<typeof buttonVariants>['size'];

export function ActionForm({
  action,
  children,
  submitLabel = 'Save',
  pendingLabel,
  variant = 'default',
  size = 'default',
  className,
  buttonClassName,
  resetOnSuccess = false,
  confirm,
  footer,
  hideSubmit = false,
}: {
  action: ActionFn;
  children?: ReactNode;
  submitLabel?: string;
  pendingLabel?: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  buttonClassName?: string;
  resetOnSuccess?: boolean;
  confirm?: string;
  footer?: ReactNode;
  hideSubmit?: boolean;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(action, null);
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    if (state?.ok && resetOnSuccess) setGeneration((g) => g + 1);
  }, [state, resetOnSuccess]);

  return (
    <form
      key={generation}
      action={formAction}
      className={className}
      onSubmit={
        confirm
          ? (e) => {
              if (!window.confirm(confirm)) e.preventDefault();
            }
          : undefined
      }
    >
      {children}

      {state && !state.ok ? (
        <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-xl border border-danger-500/25 bg-danger-50 px-3.5 py-3 text-sm text-danger-600">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">{state.error || 'Something went wrong.'}</p>
            {state.errors ? (
              <ul className="mt-1 list-inside list-disc text-xs">
                {Object.entries(state.errors).map(([k, v]) => (
                  <li key={k}>{v}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}

      {state?.ok && state.message ? (
        <div role="status" className="mt-4 flex items-start gap-2.5 rounded-xl border border-positive-500/25 bg-positive-50 px-3.5 py-3 text-sm text-positive-700">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span className="break-words">{state.message}</span>
        </div>
      ) : null}

      {!hideSubmit ? (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <SubmitButton variant={variant} size={size} pendingLabel={pendingLabel} className={buttonClassName}>
            {submitLabel}
          </SubmitButton>
          {footer}
        </div>
      ) : footer ? (
        <div className="mt-4">{footer}</div>
      ) : null}
    </form>
  );
}
