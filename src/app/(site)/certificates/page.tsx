import type { Metadata } from 'next';
import Link from 'next/link';
import { CONTAINER, PageHero, SectionLabel } from '@/components/site/section';
import { Reveal } from '@/components/site/reveal';
import { CertificateGallery, type CertItem } from '@/components/site/certificate-gallery';
import { buttonClass } from '@/components/ui/button';
import { getCertificates } from '@/lib/queries';
import { ogImage } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Certificates — verified credentials and awards',
  description: 'Certificate archive: verified credentials with public verification links, exact titles, completion dates and credential IDs — kept separate from awards without a verification link.',
  alternates: { canonical: '/certificates' },
  openGraph: { images: [ogImage], title: 'Certificates — verified credentials and awards', url: '/certificates' },
};

export default async function CertificatesPage() {
  const certificates = await getCertificates();
  const items: CertItem[] = certificates.map((c) => ({
    id: c.id,
    title: c.title,
    issuer: c.issuer,
    issuedAt: c.issuedAt ? c.issuedAt.toISOString() : null,
    credentialId: c.credentialId,
    credentialUrl: c.credentialUrl,
    imageUrl: c.media ? `/api/media/${c.media.id}` : null,
    verified: Boolean(c.credentialUrl),
  }));
  const verified = items.filter((c) => c.verified);
  const others = items.filter((c) => !c.verified);

  return (
    <div className="pf-ivory min-h-[calc(100vh-72px)] lg:min-h-[calc(100vh-92px)]">
      <PageHero
        eyebrow="Credentials"
        title={
          <>
            Certificates, with <span className="italic text-site-accent-2">primary sources.</span>
          </>
        }
        description={
          items.length > 0
            ? `${verified.length} of ${items.length} documents carry a public verification link that resolves to the issuer’s record. The rest are kept in a separate group and never labelled as verified.`
            : 'Verified credentials and awards, with issuer, title, date and credential ID.'
        }
      />

      {items.length === 0 ? (
        <section className={`${CONTAINER} py-14 sm:py-16`}>
          <Reveal className="rounded-2xl border border-dashed border-site-line px-6 py-14 text-center">
            <h2 className="site-heading text-[24px] text-site-ink">No certificates published yet</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-site-muted">
              Only certificates that were actually earned are listed here. Add one in the admin with its issuer, date, credential ID, image and verification
              link — it will appear immediately.
            </p>
            <Link href="/admin/certificates" className={buttonClass('accent', 'default', 'mt-5')}>
              Add a certificate in admin
            </Link>
          </Reveal>
        </section>
      ) : (
        <div className={CONTAINER}>
          {verified.length > 0 ? (
            <section aria-labelledby="verified-heading" className="border-b border-site-line py-12 sm:py-16">
              <Reveal className="mb-9 max-w-[64ch]">
                <SectionLabel>Verified credentials</SectionLabel>
                <h2 id="verified-heading" className="site-heading mt-4 text-[28px] leading-[1.1] text-site-ink sm:text-[36px]">
                  {verified.length} documents with a working verification link
                </h2>
                <p className="mt-3.5 text-[15.5px] leading-[1.7] text-site-ink2">
                  Each link below opens the issuer’s own record. Select a document to preview it and see the exact title, issuer, completion date and credential
                  ID as printed.
                </p>
              </Reveal>
              <Reveal delay={0.08}>
                <CertificateGallery items={verified} label="verified" />
              </Reveal>
            </section>
          ) : null}

          {others.length > 0 ? (
            <section aria-labelledby="others-heading" className="py-12 sm:py-16">
              <Reveal className="mb-9 max-w-[64ch]">
                <SectionLabel>Awards &amp; other certificates</SectionLabel>
                <h2 id="others-heading" className="site-heading mt-4 text-[28px] leading-[1.1] text-site-ink sm:text-[36px]">
                  {others.length} documents without a public verification link
                </h2>
                <p className="mt-3.5 text-[15.5px] leading-[1.7] text-site-ink2">
                  Shown as scanned or issued documents. These are not labelled as verified because the issuing body does not provide a public verification page
                  for them.
                </p>
              </Reveal>
              <Reveal delay={0.08}>
                <CertificateGallery items={others} label="awards" />
              </Reveal>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
