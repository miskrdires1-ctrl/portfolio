import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { getAdmin } from '@/lib/auth';
import { LoginForm } from '@/components/admin/login-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin sign in',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const admin = await getAdmin();
  if (admin) redirect('/admin');

  return (
    <div className="hero-glow relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 text-white">
      <div className="grid-lines absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-sm text-white/60 hover:text-white">
          <ArrowLeft className="size-4" /> Back to portfolio
        </Link>
        <div className="rounded-2xl border border-white/12 bg-white/[0.07] p-6 shadow-navy backdrop-blur-md sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-lg font-bold text-white">M</span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-300">Admin console</p>
              <h1 className="text-xl font-bold tracking-[-0.02em]">Sign in to manage the portfolio</h1>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/65">
            Manage projects, screenshots, APK releases, certificates, experience, skills, messages and site settings.
          </p>
          <div className="mt-6 rounded-2xl bg-white p-5 text-ink sm:p-6">
            <LoginForm />
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-white/50">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-300" />
            Sessions are database-backed, cookies are HTTP-only, and repeated failed attempts are throttled.
          </p>
        </div>
      </div>
    </div>
  );
}
