import type { Metadata } from 'next';
import { CONTAINER, PageHero } from '@/components/site/section';
import { Reveal } from '@/components/site/reveal';
import { getSettings } from '@/lib/settings';
import { ogImage } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How this portfolio handles the information you send through the contact form, cookies and third-party links.',
  alternates: { canonical: '/privacy' },
  openGraph: { images: [ogImage], title: 'Privacy Policy', description: 'How this portfolio handles the information you send through the contact form, cookies and third-party links.', url: '/privacy' },
};

const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: 'What this site collects',
    body: [
      'The only personal information this site collects is what you choose to send through the contact form: your name, email address, optional subject and your message.',
      'The message is stored in this site’s own database so it can be read and answered. It is not sold, rented or shared with third parties.',
    ],
  },
  {
    heading: 'Cookies and sessions',
    body: [
      'Public pages do not set tracking or advertising cookies and this site does not run third-party analytics.',
      'A signed, HTTP-only session cookie is created only when an administrator signs in to the private admin dashboard. It is not used on any public page and expires automatically.',
    ],
  },
  {
    heading: 'Fonts, images and downloads',
    body: [
      'Fonts are self-hosted with the application, so no request is made to a font CDN when you browse.',
      'APK files are served from GitHub Releases or from this site, and a SHA-256 checksum is published next to each file. The checksum verifier on the Android Apps page runs entirely in your browser.',
    ],
  },
  {
    heading: 'External links',
    body: [
      'Links to GitHub, live demos and other external sites leave this domain. Those sites operate under their own privacy policies, which are outside this site’s control.',
    ],
  },
  {
    heading: 'Removing your data',
    body: [
      'You can ask for a contact message to be deleted at any time by writing to the address on the contact page. Messages are also removed when they are no longer needed to answer your enquiry.',
    ],
  },
];

export default async function PrivacyPage() {
  const settings = await getSettings();
  return (
    <div className="pf-ivory min-h-[calc(100vh-72px)] lg:min-h-[calc(100vh-92px)]">
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        description="A short, plain-language description of what this site stores and why. Last updated December 2026."
      />
      <section className={`${CONTAINER} pb-16 pt-10 sm:pb-20 sm:pt-12`}>
        <div className="max-w-[860px] border-t border-site-line">
          {SECTIONS.map((s, i) => (
            <Reveal key={s.heading} delay={Math.min(i * 0.04, 0.16)} className="border-b border-site-line2 py-7">
              <h2 className="site-heading text-[22px] leading-snug text-site-ink sm:text-[24px]">{s.heading}</h2>
              {s.body.map((p) => (
                <p key={p.slice(0, 32)} className="mt-3 max-w-[68ch] text-[15.5px] leading-[1.7] text-site-ink2">
                  {p}
                </p>
              ))}
            </Reveal>
          ))}
        </div>
        {settings.contact_email ? (
          <p className="mt-6 max-w-[860px] text-sm text-site-muted">
            Questions about this policy? Write to{' '}
            <a href={`mailto:${settings.contact_email}`} className="font-medium text-site-accent underline decoration-site-accent/40 underline-offset-4 hover:text-site-ink">
              {settings.contact_email}
            </a>
            .
          </p>
        ) : null}
      </section>
    </div>
  );
}
