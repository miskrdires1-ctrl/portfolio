'use client';

import { useActionState, useState } from 'react';
import { AlertCircle, Eye, EyeOff, LogIn } from 'lucide-react';
import { Field, Input } from '@/components/ui/field';
import { SubmitButton } from '@/components/admin/submit-button';
import { loginAction } from '@/app/admin/actions';
import type { ActionState } from '@/lib/action-state';

export function LoginForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(loginAction, null);
  const [show, setShow] = useState(false);

  return (
    <form action={formAction} className="space-y-4">
      {state && !state.ok ? (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-danger-500/25 bg-danger-50 px-3.5 py-3 text-sm text-danger-600">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{state.error || 'Sign-in failed.'}</span>
        </div>
      ) : null}

      <Field label="Email address" htmlFor="login-email">
        <Input id="login-email" name="email" type="email" autoComplete="username" required placeholder="admin@example.com" autoFocus />
      </Field>

      <Field label="Password" htmlFor="login-password">
        <div className="relative">
          <Input id="login-password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required placeholder="••••••••••••" className="pr-11" />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? 'Hide password' : 'Show password'}
            className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-ink/5 hover:text-ink"
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>

      <SubmitButton className="w-full" size="lg" pendingLabel="Signing in…">
        <LogIn className="size-4" /> Sign in to dashboard
      </SubmitButton>
    </form>
  );
}
