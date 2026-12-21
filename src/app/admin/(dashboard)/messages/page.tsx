import Link from 'next/link';
import { Archive, CheckCheck, Inbox, Mail, MailWarning, RotateCcw, ShieldAlert, Trash2 } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/page-header';
import { ConfirmButton, PendingButton } from '@/components/admin/confirm-button';
import { deleteMessageAction, updateMessageStatusAction } from '@/app/admin/actions';
import { Badge } from '@/components/ui/badge';
import { prisma } from '@/lib/prisma';
import { formatDate, relativeTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const STATUS_VARIANT: Record<string, 'brand' | 'positive' | 'warn' | 'outline' | 'danger'> = {
  NEW: 'brand',
  READ: 'outline',
  REPLIED: 'positive',
  ARCHIVED: 'outline',
  SPAM: 'danger',
};

const EMAIL_VARIANT: Record<string, 'positive' | 'warn' | 'danger' | 'outline'> = {
  SENT: 'positive',
  NOT_CONFIGURED: 'warn',
  FAILED: 'danger',
  NOT_SENT: 'outline',
};

const EMAIL_LABEL: Record<string, string> = {
  SENT: 'Email notification sent',
  NOT_CONFIGURED: 'Email not configured — stored only',
  FAILED: 'Email delivery failed',
  NOT_SENT: 'No email attempted',
};

const FILTERS = ['ALL', 'NEW', 'READ', 'REPLIED', 'ARCHIVED', 'SPAM'] as const;

export default async function AdminMessagesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter = FILTERS.includes((status ?? 'ALL') as (typeof FILTERS)[number]) ? (status ?? 'ALL') : 'ALL';
  const [messages, counts, total] = await Promise.all([
    prisma.contactMessage.findMany({
      where: filter === 'ALL' ? undefined : { status: filter },
      orderBy: { createdAt: 'desc' },
      take: 200,
    }),
    prisma.contactMessage.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.contactMessage.count(),
  ]);
  const countBy = (s: string) => counts.find((c) => c.status === s)?._count._all ?? 0;

  return (
    <>
      <AdminPageHeader
        title="Messages"
        description="Every submission from the public contact form. Messages are validated on the server, rate-limited and protected by a honeypot field."
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = filter === f;
          const count = f === 'ALL' ? total : countBy(f);
          return (
            <Link
              key={f}
              href={f === 'ALL' ? '/admin/messages' : `/admin/messages?status=${f}`}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                active ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-ink-soft hover:border-line-strong hover:text-ink'
              }`}
            >
              {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
              <span className={`tabular rounded-full px-1.5 py-0.5 text-[10px] ${active ? 'bg-white/20 text-white' : 'bg-canvas text-muted'}`}>{count}</span>
            </Link>
          );
        })}
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <Inbox className="mx-auto size-8 text-faint" />
          <p className="mt-3 text-sm font-medium text-ink">{filter === 'ALL' ? 'No messages yet' : `No ${filter.toLowerCase()} messages`}</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            {filter === 'ALL' ? 'Messages sent through the contact form on the public site will appear here.' : 'Try another filter to see other messages.'}
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {messages.map((m) => (
            <li key={m.id} className={`rounded-2xl border bg-white p-4 shadow-card sm:p-5 ${m.status === 'NEW' ? 'border-brand-200' : 'border-line'}`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-ink">{m.name}</span>
                    <Badge variant={STATUS_VARIANT[m.status] ?? 'outline'}>{m.status}</Badge>
                    <span className="text-xs text-muted" title={formatDate(m.createdAt)}>
                      {relativeTime(m.createdAt)} · {formatDate(m.createdAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 break-all text-xs text-muted">
                    <a href={`mailto:${m.email}`} className="font-medium text-brand-700 hover:underline">
                      {m.email}
                    </a>
                  </p>
                  {m.subject ? <p className="mt-2 text-sm font-semibold text-ink">{m.subject}</p> : null}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Your message'}`)}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-600 px-3 text-[13px] font-semibold text-white transition-colors hover:bg-brand-700">
                    <Mail className="size-3.5" /> Reply by email
                  </a>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-wrap break-words rounded-xl border border-line bg-canvas/50 px-3.5 py-3 text-sm leading-relaxed text-ink-soft">{m.message}</p>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1">
                  {m.emailStatus === 'FAILED' ? <MailWarning className="size-3.5 text-danger-500" /> : <Mail className="size-3.5" />}
                  <Badge variant={EMAIL_VARIANT[m.emailStatus] ?? 'outline'}>{EMAIL_LABEL[m.emailStatus] ?? m.emailStatus}</Badge>
                </span>
                {m.emailError ? <span className="break-all text-danger-600">{m.emailError}</span> : null}
                {m.readAt ? <span>Read {relativeTime(m.readAt)}</span> : null}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-line pt-3.5">
                {m.status !== 'READ' ? (
                  <form action={updateMessageStatusAction.bind(null, m.id, 'READ')}>
                    <PendingButton pendingLabel="Updating…">
                      <CheckCheck className="size-3.5" /> Mark read
                    </PendingButton>
                  </form>
                ) : null}
                {m.status !== 'REPLIED' ? (
                  <form action={updateMessageStatusAction.bind(null, m.id, 'REPLIED')}>
                    <PendingButton pendingLabel="Updating…" variant="positive">
                      <Mail className="size-3.5" /> Mark replied
                    </PendingButton>
                  </form>
                ) : null}
                {m.status !== 'ARCHIVED' ? (
                  <form action={updateMessageStatusAction.bind(null, m.id, 'ARCHIVED')}>
                    <PendingButton pendingLabel="Updating…">
                      <Archive className="size-3.5" /> Archive
                    </PendingButton>
                  </form>
                ) : null}
                {m.status !== 'SPAM' ? (
                  <form action={updateMessageStatusAction.bind(null, m.id, 'SPAM')}>
                    <PendingButton pendingLabel="Updating…">
                      <ShieldAlert className="size-3.5" /> Spam
                    </PendingButton>
                  </form>
                ) : null}
                {m.status !== 'NEW' ? (
                  <form action={updateMessageStatusAction.bind(null, m.id, 'NEW')}>
                    <PendingButton pendingLabel="Updating…" variant="ghost">
                      <RotateCcw className="size-3.5" /> Mark unread
                    </PendingButton>
                  </form>
                ) : null}
                <form action={deleteMessageAction.bind(null, m.id)} className="ml-auto">
                  <ConfirmButton confirm={`Permanently delete the message from ${m.name} (${m.email})?`}>
                    <Trash2 className="size-3.5" /> Delete
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
