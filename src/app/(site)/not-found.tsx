import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { buttonClass } from '@/components/ui/button';

export default function NotFound() {
  return (
    <section className="hero-glow relative overflow-hidden text-white">
      <div className="grid-lines absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 py-28 text-center sm:px-6">
        <span className="grid size-14 place-items-center rounded-2xl border border-white/15 bg-white/10">
          <Compass className="size-7 text-brand-200" />
        </span>
        <p className="mt-6 font-mono text-sm text-brand-300">404</p>
        <h1 className="mt-2 text-[32px] font-bold tracking-[-0.03em] sm:text-[42px]">That page isn’t part of the build</h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/65">
          The link may be out of date, or the project has not been published yet. Everything that exists is reachable from the pages below.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonClass('default', 'default', 'bg-white text-navy-900 hover:bg-brand-50')}>
            <ArrowLeft className="size-4" /> Back home
          </Link>
          <Link href="/projects" className={buttonClass('outlineLight', 'default')}>
            Browse projects
          </Link>
          <Link href="/android" className={buttonClass('outlineLight', 'default')}>
            APK library
          </Link>
        </div>
      </div>
    </section>
  );
}
