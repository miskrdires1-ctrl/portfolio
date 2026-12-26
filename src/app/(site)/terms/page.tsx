import type { Metadata } from 'next';
import { PageHero } from '@/components/site/section';
import { getSettings } from '@/lib/settings';
import { ogImage } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms for using this portfolio site, its project information, demo links and Android APK downloads.',
  alternates: { canonical: '/terms' },
  openGraph: { images: [ogImage], title: 'Terms of Service', description: 'Terms for using this portfolio site, its project information, demo links and Android APK downloads.', url: '/terms' },
};

const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: 'Using this site',
    body: [
      'This portfolio is provided for information about my work. By browsing it you agree to use it lawfully and not to attempt to disrupt or abuse the site or the systems it links to.',
      'Content may be updated or corrected at any time without notice.',
    ],
  },
  {
    heading: 'Projects and demos',
    body: [
      'Project descriptions reflect the state of each system when they were last updated. Live demo links point to deployments that may be paused or changed, and source code belongs to its repository and its licence.',
      'Code snippets, architecture notes and screenshots are shared for reference. Please do not present them as your own work.',
    ],
  },
  {
    heading: 'Android APK downloads',
    body: [
      'APK files are published as-is from GitHub Releases, together with their SHA-256 checksum. Always verify the checksum with the built-in verifier before installing a file obtained from anywhere else.',
      'Installing software is your own decision. The apps are provided without warranty of any kind, and I am not responsible for data loss or damage resulting from installation or use.',
    ],
  },
  {
    heading: 'External links',
    body: [
      'Links to GitHub, live deployments and other external services are provided for convenience. I do not control those sites and am not responsible for their content or availability.',
    ],
  },
  {
    heading: 'Contact',
    body: [
      'If you believe something on this site is inaccurate or should be removed, send a message through the contact page and it will be reviewed.',
    ],
  },
];

export default async function TermsPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms of Service"
        description="The ground rules for using this site, its project references and its APK downloads. Last updated December 2026."
      />
      <section className="mx-auto max-w-[860px] px-4 pt-12 pb-20 sm:px-6">
        <div className="border-t border-site-line">
          {SECTIONS.map((s) => (
            <div key={s.heading} className="border-b border-site-line2 py-7">
              <h2 className="site-heading text-[22px] leading-snug text-site-ink sm:text-[24px]">{s.heading}</h2>
              {s.body.map((p) => (
                <p key={p.slice(0, 32)} className="site-prose mt-3 max-w-[68ch] text-[15.5px] leading-[1.7] text-site-ink2">
                  {p}
                </p>
              ))}
            </div>
          ))}
        </div>
        {settings.contact_email ? (
          <p className="mt-6 text-sm text-site-muted">
            Questions about these terms? Write to{' '}
            <a href={`mailto:${settings.contact_email}`} className="font-medium text-site-accent underline decoration-site-accent/40 underline-offset-4 hover:text-site-ink">
              {settings.contact_email}
            </a>
            .
          </p>
        ) : null}
      </section>
    </>
  );
}
