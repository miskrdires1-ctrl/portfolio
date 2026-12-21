import { cn } from '@/lib/utils';

const PALETTES = [
  { glow: 'rgba(26,112,200,0.55)', accent: 'from-brand-500/30', chip: 'border-brand-300/25 bg-brand-400/10 text-brand-100' },
  { glow: 'rgba(15,157,108,0.42)', accent: 'from-emerald-500/25', chip: 'border-emerald-300/25 bg-emerald-400/10 text-emerald-100' },
  { glow: 'rgba(214,173,89,0.4)', accent: 'from-amber-400/25', chip: 'border-amber-300/25 bg-amber-400/10 text-amber-100' },
  { glow: 'rgba(116,169,230,0.5)', accent: 'from-sky-400/25', chip: 'border-sky-300/25 bg-sky-400/10 text-sky-100' },
];

function paletteFor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return PALETTES[hash % PALETTES.length];
}

/**
 * Generated cover art for projects without an uploaded screenshot.
 * It is deliberately abstract (typography + wireframe panel), never a mock screenshot.
 */
export function ProjectCover({
  title,
  category,
  seed,
  repoPath,
  tech = [],
  className,
}: {
  title: string;
  category: string;
  seed: string;
  repoPath?: string | null;
  tech?: string[];
  className?: string;
}) {
  const palette = paletteFor(seed);
  const initials = title
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();

  return (
    <div className={cn('relative isolate overflow-hidden bg-navy-950', className)} aria-hidden="true">
      <div className="grid-lines absolute inset-0 opacity-80" />
      <div className="absolute -right-16 -top-24 size-72 rounded-full blur-3xl" style={{ background: palette.glow }} />
      <div className={cn('absolute -bottom-24 -left-16 size-64 rounded-full bg-gradient-to-tr to-transparent blur-3xl', palette.accent)} />

      <div className="relative flex h-full flex-col justify-between p-5">
        <div className="flex items-center justify-between gap-3 font-mono text-[11px] text-white/55">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-white/25" />
            <span className="size-2 rounded-full bg-white/15" />
            <span className="size-2 rounded-full bg-white/10" />
          </span>
          <span className="truncate">{repoPath ?? seed}</span>
        </div>

        <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-4">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/50">{category}</p>
            <p className="mt-1.5 text-2xl font-semibold leading-tight tracking-[-0.025em] text-white">{title}</p>
            {tech.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {tech.slice(0, 4).map((t) => (
                  <span key={t} className={cn('rounded-md border px-2 py-0.5 font-mono text-[10.5px]', palette.chip)}>
                    {t}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          <div className="hidden rounded-xl border border-white/12 bg-white/[0.06] px-3 py-2 text-right sm:block">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">build</p>
            <p className="font-mono text-lg font-semibold text-white">{initials}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
