import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { buttonClass } from '@/components/ui/button';

export default function NotFound() {
  return (
    <section className="relative overflow-hidden">
      <div className="site-grid absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="site-glow absolute -top-24 left-1/2 h-80 w-[640px] -translate-x-1/2 opacity-70" aria-hidden="true" />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 py-28 text-center sm:px-6">
        <span className="grid size-14 place-items-center rounded-2xl border border-site-accent/30 bg-site-accent-soft">
          <Compass className="size-7 text-site-accent" />
        </span>
        <p className="mt-6 font-mono text-sm tracking-[0.3em] text-site-accent">404</p>
        <h1 className="site-heading mt-3 text-[34px] leading-tight text-site-ink sm:text-[44px]">
          That page isn’t part of the <span className="italic text-site-accent">build</span>
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-site-ink2">
          The link may be out of date, or the project has not been published yet. Everything that exists is reachable from the pages below.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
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
  );
}
