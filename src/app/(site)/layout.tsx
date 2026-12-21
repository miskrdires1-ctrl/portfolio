import { Navbar } from '@/components/site/navbar';
import { Footer } from '@/components/site/footer';
import { getSettings } from '@/lib/settings';
import { prisma } from '@/lib/prisma';

async function loadLiveApps(): Promise<{ title: string; url: string }[]> {
  try {
    const rows = await prisma.project.findMany({
      where: { published: true, liveUrl: { not: null } },
      select: { title: true, liveUrl: true },
      orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }],
      take: 6,
    });
    return rows.map((r) => ({ title: r.title, url: r.liveUrl as string }));
  } catch {
    return [];
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, liveApps] = await Promise.all([getSettings(), loadLiveApps()]);
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer username={settings.github_username} contactEmail={settings.contact_email} liveApps={liveApps} />
    </div>
  );
}
