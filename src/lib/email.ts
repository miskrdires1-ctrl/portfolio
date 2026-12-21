import 'server-only';

export type EmailResult = { status: 'SENT' | 'FAILED' | 'NOT_CONFIGURED'; error?: string };

type ContactPayload = { name: string; email: string; subject?: string | null; message: string };

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sends the contact notification through Resend when RESEND_API_KEY and CONTACT_TO_EMAIL are set.
 * Without them the message is still stored in the admin inbox and reported as NOT_CONFIGURED.
 */
export async function sendContactNotification(msg: ContactPayload): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) return { status: 'NOT_CONFIGURED' };

  const from = process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>';
  const subject = msg.subject?.trim() || `New portfolio message from ${msg.name}`;
  const text = [`From: ${msg.name} <${msg.email}>`, '', msg.message].join('\n');
  const html = `<p><strong>${escapeHtml(msg.name)}</strong> &lt;${escapeHtml(msg.email)}&gt;</p><p style="white-space:pre-wrap">${escapeHtml(msg.message)}</p>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: msg.email, subject, text, html }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      return { status: 'FAILED', error: `Resend ${res.status}: ${body.slice(0, 200)}` };
    }
    return { status: 'SENT' };
  } catch (err) {
    return { status: 'FAILED', error: err instanceof Error ? err.message : 'Email request failed' };
  }
}
