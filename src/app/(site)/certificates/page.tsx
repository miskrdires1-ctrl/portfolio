import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, BadgeCheck, ExternalLink, ShieldAlert } from 'lucide-react';
import { PageHero } from '@/components/site/section';
import { Reveal } from '@/components/site/reveal';
import { Badge } from '@/components/ui/badge';
import { buttonClass } from '@/components/ui/button';
import { getCertificates } from '@/lib/queries';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Certificates',
  description: 'Verified certificates and credentials with issuer, date, credential ID and public verification links.',
  alternates: { canonical: '/certificates' },
};

export default async function CertificatesPage() {
  const certificates = await getCertificates();
  const verifiedCount = certificates.filter((c) => c.credentialUrl).length;

  return (
    <>
      <PageHero
        eyebrow="Certificates"
        title="Verified certificates & credentials"
        description="Only certificates with a real, working verification link carry the Verified badge. Each card shows the issuer, issue date, credential ID and an image when one has been uploaded."
      >
        {certificates.length > 0 ? (
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-sm text-white/80">
            <BadgeCheck className="size-4 text-emerald-300" />
            {certificates.length} published · {verifiedCount} with a public verification link
          </p>
        ) : null}
      </PageHero>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        {certificates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-strong bg-white/70 px-6 py-14 text-center">
            <Award className="mx-auto size-9 text-faint" />
            <h2 className="mt-3 text-lg font-bold tracking-[-0.015em] text-ink">No certificates published yet</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted">
              This page only lists credentials that were actually earned. The admin can add a certificate with its issuer, date, credential ID, an image
              and a verification link — it will appear here immediately, with a <span className="font-semibold text-ink-soft">Verified</span> badge only
              when the verification link is present.
            </p>
            <Link href="/admin/certificates" className={buttonClass('default', 'default', 'mt-5')}>
              Add a certificate in admin
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {certificates.map((cert, i) => {
              const verified = Boolean(cert.credentialUrl);
              return (
                <Reveal key={cert.id} delay={Math.min(i * 0.05, 0.2)} as="article" className="h-full">
                  <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                    {cert.media ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/api/media/${cert.media.id}`} alt={`${cert.title} certificate`} className="aspect-[4/3] w-full border-b border-line bg-canvas object-cover" />
                    ) : (
                      <div className="relative flex aspect-[16/7] items-center justify-center overflow-hidden border-b border-line bg-navy-950">
                        <div className="grid-lines absolute inset-0 opacity-70" aria-hidden="true" />
                        <Award className="relative size-10 text-brand-200" />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-2">
                        {verified ? (
                          <Badge variant="positive">
                            <BadgeCheck className="size-3.5" /> Verified
                          </Badge>
                        ) : (
                          <Badge variant="warn">
                            <ShieldAlert className="size-3.5" /> No verification link
                          </Badge>
                        )}
                      </div>
                      <h2 className="mt-3 text-base font-bold leading-snug tracking-[-0.01em] text-ink">{cert.title}</h2>
                      <p className="mt-1 text-sm font-medium text-brand-700">{cert.issuer}</p>
                      {cert.description ? <p className="mt-2.5 text-sm leading-relaxed text-muted">{cert.description}</p> : null}
                      <dl className="mt-4 space-y-1.5 text-xs">
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted">Issued</dt>
                          <dd className="font-medium text-ink-soft">{cert.issuedAt ? formatDate(cert.issuedAt, { month: 'long' }) : '—'}</dd>
                        </div>
                        {cert.credentialId ? (
                          <div className="flex justify-between gap-3">
                            <dt className="text-muted">Credential ID</dt>
                            <dd className="break-all text-right font-mono text-ink-soft">{cert.credentialId}</dd>
                          </div>
                        ) : null}
                      </dl>
                      <div className="mt-auto pt-5">
                        {cert.credentialUrl ? (
                          <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className={buttonClass('positive', 'default', 'w-full')}>
                            Verify credential <ExternalLink className="size-4" />
                          </a>
                        ) : (
                          <p className="rounded-lg border border-line bg-canvas px-3 py-2 text-center text-xs text-muted">
                            Add a public verification URL in admin to mark this certificate as verified.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
