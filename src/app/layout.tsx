import type { Metadata, Viewport } from 'next';
import { Playfair_Display, Poppins } from 'next/font/google';
import './globals.css';
import { getSettings } from '@/lib/settings';
import { siteUrl } from '@/lib/site';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
});

const poppins = Poppins({
  subsets: ['latin'],
  variable: '--font-poppins',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
});

export const viewport: Viewport = {
  themeColor: '#050806',
  width: 'device-width',
  initialScale: 1,
};

const THEME_SCRIPT = `try{var t=localStorage.getItem('pf-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;}catch(e){}`;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = settings.site_title;
  const description = settings.site_tagline;
  const name = settings.display_name;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s · ${name}` },
    description,
    applicationName: `${name} — ${settings.role_title}`,
    authors: [{ name, url: `https://github.com/${settings.github_username}` }],
    creator: name,
    keywords: [
      'Miskr Dires',
      'portfolio',
      'full-stack developer',
      'Android app developer',
      'Next.js',
      'NestJS',
      'Kotlin',
      'APK',
      'Prisma',
      'PostgreSQL',
      'AUREVIA',
      'school management',
      'Addis Ababa',
    ],
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      url: siteUrl,
      siteName: `${name} — ${settings.role_title}`,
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
    <html lang="en" className={`${playfair.variable} ${poppins.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
