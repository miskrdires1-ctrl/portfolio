import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowRight, Mail } from 'lucide-react';
import { HeroLaptop } from '@/components/site/hero-laptop';
import type { TerminalData } from '@/lib/terminal';

function rise(ms: number): CSSProperties {
  return { '--d': `${ms}ms` } as CSSProperties;
}

export function Hero({
  roleTitle,
  location,
  terminal,
}: {
  roleTitle: string;
  location: string;
  terminal: TerminalData;
}) {
  const city = location.split(',')[0]?.trim() || location;
  return (
    <section className="pf-hero relative overflow-hidden border-b border-[#1c1b19]/10" aria-label="Introduction">
      <div className="relative mx-auto max-w-[1334px] px-5 pb-14 pt-10 sm:px-8 sm:pt-14 lg:px-[52px] lg:pb-16 lg:pt-[64px]">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-6">
            <div className="hero-rise flex items-center gap-3" style={rise(0)}>
              <span className="h-7 w-[2px] rounded-full bg-[#c9b592]" aria-hidden="true" />
              <span className="inline-flex h-7 items-center gap-2 rounded-full border border-[#e4dac8] bg-[#efe8db]/80 px-3.5 text-[13px] font-medium text-[#8a6a45]">
                <span className="size-[7px] rounded-full bg-[#a8845a]" aria-hidden="true" />
                {roleTitle}
              </span>
            </div>

            <h1
              className="hero-rise mt-7 border-l-[5px] border-[#1b1c1e] pl-[22px] font-hero text-[40px] font-bold leading-[1.02] tracking-[-0.02em] text-[#1b1c1e] sm:text-[54px] lg:text-[62px] xl:text-[66px]"
              style={rise(70)}
            >
              <span className="block">I build software</span>
              <span className="block">that solves</span>
              <span className="block text-[#a27e55]">real problems.</span>
            </h1>

            <p
              className="hero-rise mt-7 max-w-[552px] text-[15.5px] leading-[1.66] text-[#3a3833] sm:text-[16.5px]"
              style={rise(140)}
            >
              I help organizations and teams build reliable web platforms, Android applications, and integrated digital
              systems. From initial database architecture to production deployment, I focus on writing clear,
              maintainable code that keeps systems running smoothly under pressure.
            </p>

            <div className="hero-rise mt-8 flex flex-wrap items-center gap-3.5" style={rise(210)}>
              <Link
                href="/projects"
                className="btn-sheen inline-flex h-[46px] items-center gap-2 rounded-full bg-[#141518] px-6 text-[14.5px] font-semibold text-white shadow-[0_18px_34px_-20px_rgba(20,21,24,0.9)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-black active:translate-y-0 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a27e55]"
              >
                View Selected Work
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-[46px] items-center gap-2 rounded-full border border-[#8c7a62] px-6 text-[14.5px] font-semibold text-[#1c1b19] transition-colors duration-150 hover:border-[#1c1b19] hover:bg-[#1c1b19] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a27e55]"
              >
                <Mail className="size-4" aria-hidden="true" />
                Contact Me
              </Link>
            </div>

            <p
              className="hero-rise mt-10 max-w-[600px] border-t border-[#ded7ca] pt-4 text-[12.5px] leading-relaxed text-[#6e685e]"
              style={rise(280)}
            >
              Based in {city} <span className="mx-1.5 text-[#b49a76]" aria-hidden="true">•</span> Focused on clean
              architecture, performance, and real-world utility.
            </p>
          </div>

          <div className="hero-rise lg:col-span-6" style={rise(160)}>
            <HeroLaptop data={terminal} />
          </div>
        </div>
      </div>
    </section>
  );
}
