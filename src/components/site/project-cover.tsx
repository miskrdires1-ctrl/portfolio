import { cn } from '@/lib/utils';

const PALETTES = [
  { glow: 'rgba(157, 178, 208, 0.30)', chip: 'border-site-accent/25 bg-site-accent-soft text-site-accent' },
  { glow: 'rgba(83, 107, 145, 0.36)', chip: 'border-site-accent/20 bg-site-accent-soft text-site-accent-2' },
  { glow: 'rgba(198, 212, 230, 0.16)', chip: 'border-site-ink/15 bg-site-ink/[0.06] text-site-ink2' },
  { glow: 'rgba(83, 107, 145, 0.24)', chip: 'border-site-accent/25 bg-site-accent-soft text-site-accent' },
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
  const titleClass = title.length > 46 ? 'text-lg' : title.length > 26 ? 'text-xl' : 'text-2xl';

  return (
    <div className={cn('relative isolate overflow-hidden bg-[#101214]', className)} aria-hidden="true">
      <div className="site-grid absolute inset-0 opacity-50" />
      <div className="absolute -right-16 -top-24 size-72 rounded-full blur-3xl" style={{ background: palette.glow }} />
      <div className="absolute -bottom-24 -left-16 size-64 rounded-full bg-[radial-gradient(circle_at_center,var(--site-glow-soft),transparent_70%)] blur-2xl" />

      <div className="relative flex h-full flex-col justify-between p-5">
        <div className="flex items-center justify-between gap-3 font-mono text-[11px] text-white/50">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-site-accent/70" />
            <span className="size-2 rounded-full bg-white/20" />
            <span className="size-2 rounded-full bg-white/10" />
          </span>
          <span className="truncate">{repoPath ?? seed}</span>
        </div>

        <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-4">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-site-accent/90">{category}</p>
            <p className={cn('site-heading mt-1.5 line-clamp-2 leading-tight text-white', titleClass)}>{title}</p>
            {tech.length > 0 ? (
              <div className="mt-3 flex max-h-[3.6rem] flex-wrap gap-1.5 overflow-hidden">
                {tech.slice(0, 4).map((t) => (
                  <span key={t} className={cn('rounded-md border px-2 py-0.5 font-mono text-[10.5px]', palette.chip)}>
                    {t}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          <div className="hidden rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2 text-right sm:block">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">build</p>
            <p className="font-mono text-lg font-semibold text-site-accent">{initials}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
