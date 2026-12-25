'use client';

import type { CSSProperties } from 'react';
import { Reveal, useInView } from '@/components/site/reveal';
import { cn } from '@/lib/utils';

export type TechItem = { name: string; src: string; blurb: string };

export type ExperienceRow = {
  id: string;
  role: string;
  organization: string;
  location: string | null;
  period: string;
  current: boolean;
  summary: string;
};

const PILLARS = ['Clean Code', 'Scalable Architecture', 'CI/CD & Cloud Infrastructure', 'Agile Delivery'];

export function TechExperience({ tech, experience }: { tech: TechItem[]; experience: ExperienceRow[] }) {
  const grid = useInView<HTMLUListElement>();
  const timeline = useInView<HTMLOListElement>();

  return (
    <section className="relative isolate overflow-hidden pt-16 sm:pt-20" aria-labelledby="tech-experience-heading">
      <div className="tx-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="tx-glow" aria-hidden="true" />

      <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6">
        <Reveal className="mx-auto max-w-[780px] text-center">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.1] bg-white/[0.035] px-4 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#9fb3ab] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            <span className="size-[7px] rounded-full bg-site-accent shadow-[0_0_12px_var(--site-glow-strong)]" aria-hidden="true" />
            Skills &amp; Journey
          </p>
          <h2
            id="tech-experience-heading"
            className="hero-serif mt-5 text-[32px] font-semibold leading-[1.08] tracking-[-0.015em] text-site-ink sm:text-[40px] lg:text-[44px]"
          >
            Core Technologies &amp; <span className="fw-title-accent">Professional Experience</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[600px] text-[15.5px] leading-[1.65] text-[#9fb2aa]">
            Architecting high-performance systems with modern toolkits and proven engineering practices.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal className="min-w-0">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-site-accent">Tech Stack</p>
            <h3 className="hero-serif mt-2.5 text-[25px] leading-[1.15] text-site-ink sm:text-[29px]">Technologies I Work With</h3>
            <p className="mt-2.5 max-w-md text-[14.5px] leading-relaxed text-[#93a59e]">
              Production-ready tools and frameworks engineered for scalability.
            </p>
            <ul ref={grid.ref} className={cn('tx-grid mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3', grid.inView && 'is-in')}>
              {tech.map((t, i) => (
                <li
                  key={t.name}
                  className="tx-card group flex flex-col items-center rounded-2xl border border-white/[0.08] bg-[linear-gradient(180deg,rgba(18,32,28,0.82)_0%,rgba(9,17,14,0.94)_100%)] px-3 py-5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-[translate,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-[rgba(134,243,189,0.34)] hover:shadow-[0_22px_50px_-26px_rgba(61,220,151,0.42)]"
                  style={{ '--i': i } as CSSProperties}
                >
                  <span className="grid size-[52px] place-items-center rounded-2xl border border-white/[0.07] bg-white/[0.045] transition-transform duration-300 ease-out group-hover:scale-105">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.src} alt="" width={32} height={32} className="size-8" loading="lazy" decoding="async" />
                  </span>
                  <span className="mt-3.5 text-[14.5px] font-semibold tracking-[-0.01em] text-site-ink">{t.name}</span>
                  <span className="mt-1 text-[12px] leading-[1.5] text-[#8ea39b]">{t.blurb}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.08} className="min-w-0">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-site-accent">Experience</p>
            <h3 className="hero-serif mt-2.5 text-[25px] leading-[1.15] text-site-ink sm:text-[29px]">Professional Journey</h3>
            <p className="mt-2.5 max-w-md text-[14.5px] leading-relaxed text-[#93a59e]">
              Recent roles and shipped products — from the database schema and API to the app in people&apos;s hands.
            </p>
            {experience.length > 0 ? (
              <ol
                ref={timeline.ref}
                className={cn('tx-timeline relative mt-7 space-y-6 border-l border-white/10 pl-7', timeline.inView && 'is-in')}
              >
                {experience.map((item, i) => (
                  <li key={item.id} className="tx-item relative" style={{ '--i': i } as CSSProperties}>
                    <span className={cn('tx-node', item.current && 'is-current')} aria-hidden="true" />
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                      <p className="min-w-0 flex-1 basis-[220px] text-[15px] font-semibold leading-snug tracking-[-0.01em] text-site-ink">
                        {item.role}
                      </p>
                      <span className="tabular inline-flex shrink-0 items-center rounded-full border border-[rgba(61,220,151,0.28)] bg-[rgba(61,220,151,0.09)] px-3 py-1 text-[11.5px] font-medium leading-none text-[#9bf5cc]">
                        {item.period}
                      </span>
                    </div>
                    <p className="mt-1 text-[12.5px] text-site-muted">
                      {item.organization}
                      {item.location ? ` · ${item.location}` : ''}
                    </p>
                    <p className="mt-2 line-clamp-2 text-[13.5px] leading-[1.6] text-[#93a59e]">{item.summary}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-7 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-6 text-sm text-site-muted">
                Experience entries are added from the admin dashboard.
              </p>
            )}
          </Reveal>
        </div>

        <Reveal delay={0.05} className="mt-10">
          <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-2xl border border-white/[0.08] bg-[linear-gradient(180deg,rgba(16,30,26,0.66)_0%,rgba(8,16,13,0.86)_100%)] px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            {PILLARS.map((pillar, i) => (
              <li key={pillar} className="flex items-center gap-3 text-[13px] font-medium text-[#b9cbc4]">
                {i > 0 ? <span className="size-1 rounded-full bg-site-accent/70" aria-hidden="true" /> : null}
                {pillar}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
