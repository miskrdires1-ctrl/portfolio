'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { buttonClass } from '@/components/ui/button';

const STATS = [
  { value: 6, suffix: '+', label: 'Years Exp.' },
  { value: 40, suffix: '+', label: 'Projects Delivered' },
  { value: 100, suffix: '%', label: 'Client Satisfaction' },
];

const PARTICLES = [
  { left: '46%', top: '40%', delay: '0s' },
  { left: '79%', top: '40%', delay: '-1.6s' },
  { left: '73.5%', top: '48.5%', delay: '-2.8s' },
  { left: '90%', top: '31%', delay: '-0.9s' },
  { left: '33%', top: '58%', delay: '-3.7s' },
];

const NODES: Array<[number, number, number, number]> = [
  [98, 15, 32, 14],
  [98, 45, 32, 13],
  [15, 69, 31, 15],
  [56, 69, 31, 15],
  [138, 69, 30, 15],
  [178, 69, 30, 15],
  [98, 95, 32, 14],
  [98, 122, 32, 13],
];

const FLOW_EDGES: Array<{ d: string; arrow?: string }> = [
  { d: 'M114 29 V45', arrow: 'M111 42 L114 45.5 L117 42' },
  { d: 'M98 51.5 H71.5 V69' },
  { d: 'M130 51.5 H153 V69' },
  { d: 'M46 76.5 H56', arrow: 'M53 73.5 L56.5 76.5 L53 79.5' },
  { d: 'M71.5 84 V102 H98' },
  { d: 'M153 84 V102 H130' },
  { d: 'M168 76.5 H178', arrow: 'M175 73.5 L178.5 76.5 L175 79.5' },
  { d: 'M114 109 V122', arrow: 'M111 119 L114 122.5 L117 119' },
];

const PULSED = [0, 1, 3, 5, 7];

function rise(ms: number): CSSProperties {
  return { '--d': `${ms}ms` } as CSSProperties;
}

function FlowDiagram() {
  return (
    <svg viewBox="0 0 220 148" className="block h-auto w-full" role="img" aria-label="Connected system architecture diagram">
      <g fill="none" stroke="rgba(176, 240, 214, 0.5)" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
        {FLOW_EDGES.map((e) => (
          <path key={e.d} d={e.d} />
        ))}
        <path d="M130 128.5 H148" opacity="0.35" />
        {FLOW_EDGES.filter((e) => e.arrow).map((e) => (
          <path key={`arrow-${e.d}`} d={e.arrow} />
        ))}
      </g>
      <g fill="none" stroke="var(--site-accent-2)" strokeWidth="1.8" strokeLinecap="round">
        {PULSED.map((idx, i) => (
          <path key={`pulse-${idx}`} d={FLOW_EDGES[idx].d} className="flow-pulse" style={{ animationDelay: `${-i * 0.62}s` }} />
        ))}
      </g>
      <g fill="rgba(61, 220, 151, 0.17)" stroke="rgba(190, 245, 222, 0.6)" strokeWidth="1.15">
        {NODES.map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx="3.5" />
        ))}
        <rect x="148" y="124" width="28" height="11" rx="3.5" opacity="0.45" />
      </g>
    </svg>
  );
}

export function Hero({
  displayName,
  roleTitle,
  tagline,
}: {
  displayName: string;
  roleTitle: string;
  tagline: string;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [counts, setCounts] = useState<number[]>(() => STATS.map((s) => s.value));

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    const flush = () => {
      raf = 0;
      el.style.setProperty('--mx', tx.toFixed(3));
      el.style.setProperty('--my', ty.toFixed(3));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(flush);
    };
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      tx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
      ty = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
      schedule();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      schedule();
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setCounts(STATS.map(() => 0));
    let raf = 0;
    const start = performance.now() + 520;
    const duration = 1300;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - Math.pow(1 - p, 3);
      setCounts(STATS.map((s) => Math.round(s.value * eased)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section ref={sectionRef} className="relative isolate overflow-hidden" aria-label="Introduction">
      <div className="hero-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="hero-ambient" aria-hidden="true" />

      <div className="relative mx-auto max-w-[1240px] px-4 pb-10 pt-10 sm:px-6 sm:pt-12 lg:pb-20 lg:pt-10">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="relative z-10 lg:col-span-6">
            <p
              className="hero-rise inline-flex items-center gap-2.5 rounded-full border border-[rgba(134,243,189,0.2)] bg-[rgba(10,22,19,0.66)] px-3.5 py-1.5 text-[12px] font-medium tracking-[0.01em] text-[#d4e9df] backdrop-blur"
              style={rise(0)}
            >
              <span className="hero-dot inline-flex size-[7px] rounded-full bg-site-accent" aria-hidden="true" />
              Senior {roleTitle}
            </p>

            <h1 className="mt-6">
              <span
                className="hero-rise hero-serif hero-name block text-[52px] leading-[0.98] sm:text-[66px] lg:text-[72px] xl:text-[92px]"
                style={rise(80)}
              >
                {displayName}
              </span>
              <span
                className="hero-rise mt-3 block text-[23px] font-normal leading-[1.15] tracking-[-0.01em] text-[#cfdad5] sm:text-[27px] xl:text-[34px]"
                style={rise(160)}
              >
                {roleTitle}
              </span>
            </h1>

            <p className="hero-rise mt-5 max-w-[500px] text-[15.5px] leading-[1.7] text-[#a3b4ad]" style={rise(240)}>
              {tagline}
            </p>

            <div className="hero-rise mt-8 flex flex-wrap items-center gap-3" style={rise(320)}>
              <Link href="/projects" className={buttonClass('accent', 'lg', 'h-[48px] px-6 text-[14.5px]')}>
                Explore My Work <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/contact"
                className="hero-ghost-btn inline-flex h-[48px] items-center justify-center rounded-full px-7 text-[14.5px] font-medium text-site-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgba(134,243,189,0.5)] hover:bg-[rgba(61,220,151,0.08)] active:translate-y-0 active:scale-[0.97]"
              >
                Contact Me
              </Link>
            </div>

            <p className="hero-rise mt-8 text-[13px] font-medium tracking-[0.02em] text-[#8ea19a]" style={rise(400)}>
              Build <span className="mx-1.5 text-site-accent/70">·</span> Innovate <span className="mx-1.5 text-site-accent/70">·</span> Scale
            </p>

            <ul className="hero-rise mt-9 grid grid-cols-3 sm:flex sm:items-stretch" style={rise(480)} aria-label="Career highlights">
              {STATS.map((stat, i) => (
                <li
                  key={stat.label}
                  className={
                    i === 0
                      ? 'pr-3 sm:pr-10'
                      : 'border-l border-white/10 pl-3 pr-3 last:pr-0 sm:pl-10 sm:pr-10'
                  }
                >
                  <span className="tabular block text-[24px] font-medium leading-none tracking-[-0.01em] text-[#e9f5f0] sm:text-[27px]">
                    {counts[i]}
                    {stat.suffix}
                  </span>
                  <span className="mt-2 block text-[11.5px] leading-tight text-[#8ea19a] sm:text-[12.5px]">{stat.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="hero-art-in relative mx-auto w-full max-w-[560px] lg:max-w-none xl:w-[120%]">
              <div className="hero-parallax relative aspect-[734/682] w-full">
                <picture>
                  <source
                    type="image/webp"
                    srcSet="/images/hero-laptop-640.webp 640w, /images/hero-laptop.webp 1024w"
                    sizes="(min-width: 1024px) 620px, 92vw"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/hero-laptop.jpg"
                    alt="Laptop showing a dark code editor on a reflective glass desk with emerald glow"
                    width={1024}
                    height={1024}
                    className="hero-art-img absolute inset-0 h-full w-full object-cover"
                    fetchPriority="high"
                    decoding="async"
                  />
                </picture>
                {PARTICLES.map((p) => (
                  <span
                    key={`${p.left}-${p.top}`}
                    className="hero-particle"
                    style={{ left: p.left, top: p.top, '--pd': p.delay } as CSSProperties}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <div className="hero-parallax-strong absolute left-[12%] top-[17%] w-[30%] min-w-[136px] max-w-[232px]">
                <div className="hero-float hero-float-card">
                  <div className="hero-glass rounded-[14px] p-2.5 sm:p-3">
                    <FlowDiagram />
                  </div>
                </div>
              </div>

              <div className="hero-parallax-strong absolute right-[3%] top-[44.5%] flex flex-col items-start gap-2 sm:left-[72.5%] sm:right-auto xl:left-[66%]">
                <div className="hero-float hero-float-b">
                  <span className="hero-chip">Clean Code</span>
                </div>
                <div className="hero-float hero-float-c">
                  <span className="hero-chip">Scalable Systems</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-bottom-fade pointer-events-none" aria-hidden="true" />
    </section>
  );
}
