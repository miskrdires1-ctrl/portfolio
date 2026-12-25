import { Navbar } from '@/components/site/navbar';
import { Footer } from '@/components/site/footer';
import { MobileCta } from '@/components/site/mobile-cta';
import { cvHref, getSettings } from '@/lib/settings';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <div id="top" className="site-root flex min-h-screen flex-col overflow-x-clip">
      <noscript>
        <style>{`.reveal,.reveal-group>.reveal-item,.fw-card,.tx-card,.tx-item,.cr-tile,.apk-card,.apk-row{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-site-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-site-accent-ink"
      >
        Skip to content
      </a>
      <Navbar
        displayName={settings.display_name}
        roleTitle={settings.role_title}
        cvHref={cvHref(settings)}
        contactEmail={settings.contact_email}
      />
      <main id="main" className="flex-1 pb-20 md:pb-0">
        {children}
      </main>
      <Footer settings={settings} />
      <MobileCta email={settings.contact_email} />
    </div>
  );
}
