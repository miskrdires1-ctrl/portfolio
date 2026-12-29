'use client';

import { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { Field, Input, Textarea } from '@/components/ui/field';
import { Button } from '@/components/ui/button';

type FieldErrors = Partial<Record<'name' | 'email' | 'subject' | 'message', string>>;
type Status = 'idle' | 'sending' | 'sent' | 'error';

const LIMITS = { name: [2, 80], email: [5, 160], subject: [0, 120], message: [20, 4000] } as const;

const DARK_FIELD =
  'border-site-line bg-site-panel2 text-site-ink placeholder:text-site-muted focus:border-site-accent focus:ring-site-accent/15 aria-[invalid=true]:border-red-400';

export function ContactForm({ tone = 'dark', compact = false }: { tone?: 'dark' | 'ivory'; compact?: boolean }) {
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [emailNote, setEmailNote] = useState<string | null>(null);
  const startedAt = useRef<number>(Date.now());
  const formRef = useRef<HTMLFormElement>(null);
  const FIELD_TEXT = {
    labelClassName: 'text-site-ink2',
    hintClassName: 'text-site-muted',
    errorClassName: tone === 'ivory' ? 'text-red-700' : 'text-red-300',
  };

  function validate(values: { name: string; email: string; subject: string; message: string }): FieldErrors {
    const e: FieldErrors = {};
    const name = values.name.trim();
    const email = values.email.trim();
    const message = values.message.trim();
    if (name.length < LIMITS.name[0]) e.name = 'Please enter your name (at least 2 characters).';
    else if (name.length > LIMITS.name[1]) e.name = 'Name must be 80 characters or fewer.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = 'Enter a valid email address, e.g. you@example.com.';
    else if (email.length > LIMITS.email[1]) e.email = 'Email must be 160 characters or fewer.';
    if (values.subject.trim().length > LIMITS.subject[1]) e.subject = 'Subject must be 120 characters or fewer.';
    if (message.length < LIMITS.message[0]) e.message = 'Please write at least 20 characters so I can help properly.';
    else if (message.length > LIMITS.message[1]) e.message = 'Message must be 4,000 characters or fewer.';
    return e;
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const formData = new FormData(event.currentTarget);
    const values = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      subject: String(formData.get('subject') ?? ''),
      message: String(formData.get('message') ?? ''),
    };
    const localErrors = validate(values);
    setErrors(localErrors);
    setFormError(null);
    if (Object.keys(localErrors).length > 0) {
      const first = Object.keys(localErrors)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          website: String(formData.get('website') ?? ''),
          elapsedMs: Date.now() - startedAt.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: FieldErrors;
        email?: string;
      };
      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setFormError(data.error || 'Your message could not be sent. Please try again.');
        setStatus('error');
        return;
      }
      setEmailNote(
        data.email === 'SENT'
          ? 'A notification email was sent as well.'
          : 'The message is saved in the admin inbox. Email notifications are not configured on this server yet.',
      );
      setStatus('sent');
      formRef.current?.reset();
    } catch {
      setFormError('Network error — please check your connection and try again.');
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="rounded-2xl border border-site-accent/30 bg-site-accent-soft p-6 text-center sm:p-8">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-site-accent-deep text-site-accent-ink">
          <CheckCircle2 className="size-6" />
        </span>
        <h3 className="site-heading mt-4 text-[24px] text-site-ink">Message received</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-site-ink2">
          Thanks for reaching out. Your message is stored in the inbox and will be answered at the email address you provided.
        </p>
        {emailNote ? <p className="mt-2 text-xs text-site-muted">{emailNote}</p> : null}
        <Button
          variant="panel"
          className="mt-5 rounded-full"
          onClick={() => {
            setStatus('idle');
            setErrors({});
            setFormError(null);
            startedAt.current = Date.now();
          }}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="rounded-2xl border border-site-line bg-site-panel p-5 shadow-site sm:p-6" aria-label="Contact form" data-contact-form={tone}>
      {formError ? (
        <div
          role="alert"
          className={
            tone === 'ivory'
              ? 'mb-5 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-3.5 py-3 text-sm text-red-800'
              : 'mb-5 flex items-start gap-2.5 rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-300'
          }
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" htmlFor="contact-name" error={errors.name} {...FIELD_TEXT}>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder="Jane Doe"
            required
            maxLength={80}
            className={DARK_FIELD}
            aria-invalid={errors.name ? 'true' : undefined}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
          />
        </Field>
        <Field label="Email address" htmlFor="contact-email" error={errors.email} {...FIELD_TEXT}>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="jane@company.com"
            required
            maxLength={160}
            className={DARK_FIELD}
            aria-invalid={errors.email ? 'true' : undefined}
          />
        </Field>
      </div>

      {!compact ? (
        <Field label="Subject (optional)" htmlFor="contact-subject" error={errors.subject} className="mt-4" {...FIELD_TEXT}>
          <Input id="contact-subject" name="subject" placeholder="Project enquiry, APK distribution, collaboration…" maxLength={120} className={DARK_FIELD} aria-invalid={errors.subject ? 'true' : undefined} />
        </Field>
      ) : null}

      <Field
        label="Message"
        htmlFor="contact-message"
        error={errors.message}
        hint={compact ? undefined : `${LIMITS.message[0]}–${LIMITS.message[1]} characters. Mention the system, timeline and what “done” looks like.`}
        className="mt-4"
        {...FIELD_TEXT}
      >
        <Textarea
          id="contact-message"
          name="message"
          rows={6}
          required
          maxLength={4000}
          placeholder="Tell me about the project, the users and the deadline…"
          className={DARK_FIELD}
          aria-invalid={errors.message ? 'true' : undefined}
        />
      </Field>

      {/* Honeypot — hidden from people, tempting to bots */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-xs leading-relaxed text-site-muted">
          {compact
            ? 'Validated in the browser and on the server. Your email is only used to reply.'
            : 'Server-side validation, honeypot and rate limiting protect this form. Your email is only used to reply.'}
        </p>
        {tone === 'ivory' ? (
          <button
            type="submit"
            disabled={status === 'sending'}
            className="btn-sheen inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#a27e55] px-6 text-[13.5px] font-semibold text-white shadow-[0_16px_30px_-18px_rgba(162,126,85,0.9)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#8a6a45] active:translate-y-0 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a27e55] disabled:pointer-events-none disabled:opacity-55 sm:w-auto"
          >
            {status === 'sending' ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {status === 'sending' ? 'Sending…' : 'Send Message'}
          </button>
        ) : (
          <Button type="submit" variant="accent" size="lg" disabled={status === 'sending'} className="w-full shrink-0 sm:w-auto">
            {status === 'sending' ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </Button>
        )}
      </div>
    </form>
  );
}
