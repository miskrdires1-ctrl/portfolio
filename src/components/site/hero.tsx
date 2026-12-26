import Link from 'next/link';
import type { CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { buttonClass } from '@/components/ui/button';

function rise(ms: number): CSSProperties {
  return { '--d': `${ms}ms` } as CSSProperties;
}

export type HeroPreview = {
  slug: string;
  title: string;
  category: string;
  imageUrl: string;
  caption: string | null;
};

export function Hero({
  roleTitle,
  tagline,
  location,
  availability,
  preview,
}: {
  roleTitle: string;
  tagline: string;
  location?: string | null;
  availability?: string | null;
  preview: HeroPreview | null;
}) {
  return (
    <section className="relative overflow-hidden border-b border-site-line" aria-label="Introduction">
      <div className="site-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1240px] px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:pb-24 lg:pt-24">
        <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <p
              className="hero-rise flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-medium uppercase tracking-[0.2em] text-site-ink2"
              style={rise(0)}
            >
              <span>{roleTitle}</span>
              {location ? (
                <>
                  <span className="text-site-muted" aria-hidden="true">
                    /
                  </span>
                  <span>{location}</span>
                </>
              ) : null}
            </p>

            <h1
              className="hero-rise hero-serif mt-6 max-w-[13ch] text-[46px] leading-[1.0] text-site-ink sm:text-[64px] lg:text-[74px] xl:text-[86px]"
              style={rise(70)}
            >
              I build software that solves <span className="italic text-site-accent-2">real problems.</span>
            </h1>

            <p
              className="hero-rise mt-7 max-w-[560px] text-[16.5px] leading-[1.75] text-site-ink2 sm:text-[17.5px]"
              style={rise(150)}
            >
              {tagline}
            </p>

            <div className="hero-rise mt-9 flex flex-wrap items-center gap-3" style={rise(230)}>
              <Link href="/projects" className={buttonClass('accent', 'lg', 'h-12 rounded-full px-6 text-[14.5px]')}>
                View selected work <ArrowRight className="size-4" />
              </Link>
              <Link href="/contact" className={buttonClass('accentOutline', 'lg', 'h-12 rounded-full px-6 text-[14.5px]')}>
                Contact me
              </Link>
            </div>

            {availability ? (
              <p className="hero-rise mt-9 inline-flex items-center gap-2.5 text-[13px] text-site-muted" style={rise(300)}>
                <span className="size-1.5 rounded-full bg-site-accent" aria-hidden="true" />
                {availability}
              </p>
            ) : null}
          </div>

          {preview ? (
            <div className="lg:col-span-5">
              <figure className="hero-rise" style={rise(180)}>
                <Link
                  href={`/projects/${preview.slug}`}
                  className="group block overflow-hidden rounded-lg border border-site-line bg-site-panel transition-colors hover:border-site-accent/50"
                  aria-label={`${preview.title} — open case study`}
                >
                  <span className="flex items-center gap-2 border-b border-site-line2 px-3.5 py-2.5">
                    <span className="flex gap-1.5" aria-hidden="true">
                      <span className="size-2 rounded-full bg-site-line" />
                      <span className="size-2 rounded-full bg-site-line" />
                      <span className="size-2 rounded-full bg-site-line" />
                    </span>
                    <span className="ml-1 truncate font-mono text-[11px] text-site-muted">{preview.slug}</span>
                    <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-[11px] text-site-accent">
                      <span className="size-1.5 rounded-full bg-site-accent" aria-hidden="true" /> live
                    </span>
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview.imageUrl}
                    alt={`${preview.title} — screen from the live deployment`}
                    width={1280}
                    height={800}
                    className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                    fetchPriority="high"
                    decoding="async"
                  />
                </Link>
                <figcaption className="mt-3.5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-accent">{preview.category}</p>
                    <p className="mt-1 text-[15px] font-semibold leading-snug text-site-ink">{preview.title}</p>
                    {preview.caption ? <p className="mt-0.5 text-[12.5px] leading-relaxed text-site-muted">{preview.caption}</p> : null}
                  </div>
                  <Link
                    href={`/projects/${preview.slug}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md py-1 text-[13px] font-semibold text-site-accent transition-colors hover:text-site-ink"
                  >
                    Case study <ArrowRight className="size-3.5" />
                  </Link>
                </figcaption>
              </figure>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
