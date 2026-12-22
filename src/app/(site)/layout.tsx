import { Navbar } from '@/components/site/navbar';
import { Footer } from '@/components/site/footer';
import { cvHref, getSettings } from '@/lib/settings';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <div className="site-root flex min-h-screen flex-col overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-site-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-site-accent-ink"
      >
        Skip to content
      </a>
      <Navbar displayName={settings.display_name} roleTitle={settings.role_title} cvHref={cvHref(settings)} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} />
    </div>
  );
}
