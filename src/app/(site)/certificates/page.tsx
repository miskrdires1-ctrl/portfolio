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
        title={
          <>
            Verified certificates &amp; <span className="italic text-site-accent">credentials</span>
          </>
        }
        description="Only certificates with a real, working verification link carry the Verified badge. Each card shows the issuer, issue date, credential ID and an image when one has been uploaded."
      >
        {certificates.length > 0 ? (
          <p className="inline-flex items-center gap-2 rounded-full border border-site-line bg-site-panel px-3.5 py-1.5 text-sm text-site-ink2">
            <BadgeCheck className="size-4 text-site-accent" />
            {certificates.length} published · {verifiedCount} with a public verification link
          </p>
        ) : null}
      </PageHero>

      <section className="mx-auto max-w-[1240px] px-4 pt-14 sm:px-6">
        {certificates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-site-line bg-site-panel/60 px-6 py-14 text-center">
            <Award className="mx-auto size-9 text-site-accent/70" />
            <h2 className="site-heading mt-4 text-[24px] text-site-ink">No certificates published yet</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-site-muted">
              This page only lists credentials that were actually earned. The admin can add a certificate with its issuer, date, credential ID, an image
              and a verification link — it will appear here immediately, with a <span className="font-semibold text-site-ink2">Verified</span> badge only
              when the verification link is present.
            </p>
            <Link href="/admin/certificates" className={buttonClass('accent', 'default', 'mt-5')}>
              Add a certificate in admin
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {certificates.map((cert, i) => {
              const verified = Boolean(cert.credentialUrl);
              return (
                <Reveal key={cert.id} delay={Math.min(i * 0.05, 0.2)} as="article" className="h-full">
                  <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-site-line bg-site-panel transition-colors hover:border-site-accent/40">
                    {cert.media ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/api/media/${cert.media.id}`} alt={`${cert.title} certificate`} className="aspect-[4/3] w-full border-b border-site-line bg-site-panel2 object-cover" />
                    ) : (
                      <div className="relative flex aspect-[16/7] items-center justify-center overflow-hidden border-b border-site-line bg-[#060f0c]">
                        <div className="site-grid absolute inset-0 opacity-60" aria-hidden="true" />
                        <Award className="relative size-10 text-site-accent" />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-2">
                        {verified ? (
                          <Badge variant="accent">
                            <BadgeCheck className="size-3.5" /> Verified
                          </Badge>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-300">
                            <ShieldAlert className="size-3.5" /> No verification link
                          </span>
                        )}
                      </div>
                      <h2 className="mt-3 text-base font-bold leading-snug tracking-[-0.01em] text-site-ink">{cert.title}</h2>
                      <p className="mt-1 text-sm font-medium text-site-accent">{cert.issuer}</p>
                      {cert.description ? <p className="mt-2.5 text-sm leading-relaxed text-site-ink2">{cert.description}</p> : null}
                      <dl className="mt-4 space-y-1.5 text-xs">
                        <div className="flex justify-between gap-3">
                          <dt className="text-site-muted">Issued</dt>
                          <dd className="font-medium text-site-ink2">{cert.issuedAt ? formatDate(cert.issuedAt, { month: 'long' }) : '—'}</dd>
                        </div>
                        {cert.credentialId ? (
                          <div className="flex justify-between gap-3">
                            <dt className="text-site-muted">Credential ID</dt>
                            <dd className="break-all text-right font-mono text-site-ink2">{cert.credentialId}</dd>
                          </div>
                        ) : null}
                      </dl>
                      <div className="mt-auto pt-5">
                        {cert.credentialUrl ? (
                          <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className={buttonClass('accent', 'default', 'w-full')}>
                            Verify credential <ExternalLink className="size-4" />
                          </a>
                        ) : (
                          <p className="rounded-full border border-site-line bg-site-panel2 px-3 py-2 text-center text-xs text-site-muted">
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
