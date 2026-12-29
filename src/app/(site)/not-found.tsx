import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { buttonClass } from '@/components/ui/button';
import { CONTAINER, rise } from '@/components/site/section';

export default function NotFound() {
  return (
    <div className="pf-ivory min-h-[calc(100vh-72px)] lg:min-h-[calc(100vh-92px)]">
      <section className="relative overflow-hidden border-b border-site-line">
        <div className="site-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className={`${CONTAINER} relative flex flex-col items-center py-24 text-center sm:py-28`}>
          <span className="hero-rise grid size-14 place-items-center rounded-2xl border border-site-accent/30 bg-site-accent-soft" style={rise(0)}>
            <Compass className="size-7 text-site-accent" />
          </span>
          <p className="hero-rise mt-6 font-mono text-sm tracking-[0.3em] text-site-accent" style={rise(70)}>404</p>
          <h1 className="site-heading hero-rise mt-3 max-w-[18ch] text-[34px] leading-tight text-site-ink sm:text-[44px]" style={rise(140)}>
            That page isn’t part of the <span className="italic text-site-accent">build</span>
          </h1>
          <p className="hero-rise mt-4 max-w-md text-[15px] leading-relaxed text-site-ink2" style={rise(210)}>
            The link may be out of date, or the project has not been published yet. Everything that exists is reachable from the pages below.
          </p>
          <div className="hero-rise mt-8 flex flex-wrap justify-center gap-3" style={rise(280)}>
            <Link href="/" className={buttonClass('accent', 'default')}>
              <ArrowLeft className="size-4" /> Back home
            </Link>
            <Link href="/projects" className={buttonClass('panel', 'default')}>
              Browse projects
            </Link>
            <Link href="/android" className={buttonClass('panel', 'default')}>
              APK library
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
