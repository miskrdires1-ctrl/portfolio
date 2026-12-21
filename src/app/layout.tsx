import type { Metadata, Viewport } from 'next';
import './globals.css';
import { getSettings } from '@/lib/settings';
import { siteUrl } from '@/lib/site';

export const viewport: Viewport = {
  themeColor: '#0a1e3a',
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = settings.site_title;
  const description = settings.site_tagline;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: '%s · miskrdires1-ctrl' },
    description,
    applicationName: 'miskrdires1-ctrl Portfolio',
    authors: [{ name: 'miskrdires1-ctrl', url: `https://github.com/${settings.github_username}` }],
    creator: 'miskrdires1-ctrl',
    keywords: ['portfolio', 'full-stack developer', 'Next.js', 'NestJS', 'Android APK', 'Prisma', 'PostgreSQL', 'AUREVIA', 'school management'],
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      url: siteUrl,
      siteName: 'miskrdires1-ctrl — Portfolio',
      title,
      description,
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    icons: { icon: '/icon.svg' },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
