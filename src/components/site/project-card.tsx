import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Download, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ProjectCover } from '@/components/site/project-cover';
import { cn, formatDate, languageColor, relativeTime } from '@/lib/utils';

export type ProjectCardData = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  category: string;
  status: string;
  year: number | null;
  featured: boolean;
  githubRepo: string | null;
  liveUrl: string | null;
  liveLabel: string | null;
  techStack: string[];
  language?: string | null;
  pushedAt?: Date | string | null;
  screenshotUrl?: string | null;
  apkCount?: number;
};

export function StatusBadge({ status }: { status: string }) {
  if (status === 'LIVE') return <Badge variant="positive">Live</Badge>;
  if (status === 'SHIPPED') return <Badge variant="brand">Shipped</Badge>;
  if (status === 'PROTOTYPE') return <Badge variant="warn">Prototype</Badge>;
  if (status === 'ARCHIVED') return <Badge variant="outline">Archived</Badge>;
  return <Badge>{status}</Badge>;
}

export function ProjectCard({ project, className }: { project: ProjectCardData; className?: string }) {
  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-lift',
        className,
      )}
    >
      <Link href={`/projects/${project.slug}`} className="relative block aspect-[16/9] overflow-hidden" tabIndex={-1} aria-hidden="true">
        {project.screenshotUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={project.screenshotUrl} alt="" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
        ) : (
          <ProjectCover
            title={project.title}
            category={project.category}
            seed={project.slug}
            repoPath={project.githubRepo}
            tech={project.techStack}
            className="h-full w-full transition-transform duration-500 group-hover:scale-[1.02]"
          />
        )}
        {project.featured ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-brand-700 shadow-sm">
            <Sparkles className="size-3" /> Featured
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">{project.category}</Badge>
          <StatusBadge status={project.status} />
          {project.year ? <span className="ml-auto font-mono text-xs text-faint">{project.year}</span> : null}
        </div>

        <h3 className="mt-3 text-lg font-semibold tracking-[-0.015em] text-ink">
          <Link href={`/projects/${project.slug}`} className="hover:text-brand-700">
            {project.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-[13px] font-medium text-brand-700">{project.tagline}</p>
        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">{project.summary}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 5).map((t) => (
            <span key={t} className="rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-soft">
              {t}
            </span>
          ))}
          {project.techStack.length > 5 ? (
            <span className="px-1 py-0.5 font-mono text-[11px] text-faint">+{project.techStack.length - 5}</span>
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="flex min-w-0 items-center gap-3 text-xs text-muted">
            {project.language ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full" style={{ background: languageColor(project.language) }} />
                {project.language}
              </span>
            ) : null}
            {project.pushedAt ? <span className="truncate">Updated {relativeTime(project.pushedAt)}</span> : null}
            {project.apkCount ? (
              <span className="inline-flex items-center gap-1 font-medium text-ink-soft">
                <Download className="size-3.5" /> {project.apkCount} APK{project.apkCount === 1 ? '' : 's'}
              </span>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-positive-500/25 bg-positive-50 px-2.5 text-xs font-semibold text-positive-700 transition-colors hover:bg-positive-500 hover:text-white"
                title="Open the deployed application"
              >
                Live <ArrowUpRight className="size-3.5" />
              </a>
            ) : null}
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-navy-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Case study <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function metaLine(pushedAt?: Date | string | null) {
  return pushedAt ? formatDate(pushedAt) : '—';
}
