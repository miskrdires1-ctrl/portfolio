import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CONTAINER, PageHero, SectionLabel } from '@/components/site/section';
import { Reveal } from '@/components/site/reveal';
import { buttonClass } from '@/components/ui/button';
import { getGithubLanguageSummary, getSkillCategories } from '@/lib/queries';
import { languageColor } from '@/lib/utils';
import { ogImage } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Skills — technologies behind the projects',
  description: 'Technologies and tools used across shipped systems: Next.js, NestJS, Prisma, PostgreSQL, Kotlin, Jetpack Compose and more — with language data measured from GitHub.',
  alternates: { canonical: '/skills' },
  openGraph: { images: [ogImage], title: 'Skills — technologies behind the projects', url: '/skills' },
};

function Meter({ level }: { level: number }) {
  const clamped = Math.max(1, Math.min(5, level));
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={`Proficiency ${clamped} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`h-1 w-3.5 rounded-full ${n <= clamped ? 'bg-site-accent' : 'bg-site-line2'}`} />
      ))}
    </span>
  );
}

export default async function SkillsPage() {
  const [categories, languages] = await Promise.all([getSkillCategories(), getGithubLanguageSummary()]);
  const totalBytes = languages.reduce((n, l) => n + l.bytes, 0) || 1;

  return (
    <div className="pf-ivory min-h-[calc(100vh-72px)] lg:min-h-[calc(100vh-92px)]">
      <PageHero
        eyebrow="Skills"
        title={
          <>
            Technologies and tools I use to <span className="italic text-site-accent-2">ship.</span>
          </>
        }
        description="The stack below is the one behind the projects on this site — each skill lists where it was used, and the language chart is measured from the public repositories on GitHub."
      />

      <section className={`${CONTAINER} pb-16 pt-12 sm:pb-20 sm:pt-16`}>
        <Reveal className="border-b border-site-line pb-12">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <SectionLabel>Measured from GitHub</SectionLabel>
              <h2 className="site-heading mt-4 text-[28px] leading-[1.1] text-site-ink sm:text-[34px]">Language footprint across public repositories</h2>
            </div>
            <Link href="/projects#repositories" className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-site-accent transition-colors hover:text-site-ink">
              Browse repositories <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
          {languages.length > 0 ? (
            <>
              <div className="pf-grow-x mt-6 flex h-2.5 w-full overflow-hidden rounded-full bg-site-panel2" role="img" aria-label="Language distribution by bytes">
                {languages.map((l) => (
                  <span key={l.name} style={{ width: `${Math.max(l.percent, 1.5)}%`, background: languageColor(l.name) }} title={`${l.name} ${l.percent}%`} />
                ))}
              </div>
              <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-3 lg:grid-cols-4">
                {languages.map((l) => (
                  <li key={l.name} className="flex items-center justify-between gap-2 border-b border-site-line2 pb-2">
                    <span className="inline-flex min-w-0 items-center gap-2 text-site-ink2">
                      <span className="size-2.5 shrink-0 rounded-full" style={{ background: languageColor(l.name) }} aria-hidden="true" />
                      <span className="truncate font-medium">{l.name}</span>
                    </span>
                    <span className="tabular font-mono text-xs text-site-muted">{l.percent}%</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-site-muted">Computed from the GitHub languages API over {(totalBytes / 1024).toLocaleString('en-US', { maximumFractionDigits: 0 })} KB of source code.</p>
            </>
          ) : (
            <p className="mt-4 text-sm text-site-muted">No language data yet — run a GitHub sync from the admin dashboard.</p>
          )}
        </Reveal>

        {categories.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-site-line px-6 py-12 text-center text-sm text-site-muted">
            Skills have not been configured yet. Add categories and skills from the admin dashboard.
          </p>
        ) : (
          <div className="mt-12 grid gap-x-10 gap-y-12 md:grid-cols-2">
            {categories.map((cat, ci) => (
              <Reveal key={cat.id} as="section" delay={Math.min((ci % 2) * 0.06, 0.12)}>
                <h2 className="site-heading text-[24px] leading-tight text-site-ink">{cat.name}</h2>
                {cat.description ? <p className="mt-1.5 text-sm leading-relaxed text-site-ink2">{cat.description}</p> : null}
                <ul className="mt-5 border-t border-site-line">
                  {cat.skills.map((s) => (
                    <li key={s.id} className="flex flex-col gap-1.5 border-b border-site-line2 py-3.5 transition-colors hover:bg-white/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-site-ink">{s.name}</p>
                        {s.evidence ? <p className="mt-0.5 text-xs leading-relaxed text-site-muted">{s.evidence}</p> : null}
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <Meter level={s.level} />
                        <span className="tabular w-7 text-right font-mono text-xs text-site-muted">{Math.max(1, Math.min(5, s.level))}/5</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        )}

        <Reveal className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-site-line pt-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="site-heading text-[24px] leading-tight text-site-ink">See the skills applied in real systems</h2>
            <p className="mt-1 text-sm text-site-ink2">Each case study lists the stack, the architecture and the shipped features.</p>
          </div>
          <Link href="/projects" className={buttonClass('accent', 'default', 'shrink-0')}>
            View projects <ArrowRight className="size-4" />
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
