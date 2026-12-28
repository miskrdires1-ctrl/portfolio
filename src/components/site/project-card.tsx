import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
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
  shots?: { id: string; url: string; caption: string | null }[];
};

export function StatusBadge({ status }: { status: string }) {
  if (status === 'LIVE') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-site-accent/35 bg-site-accent-soft px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-site-accent">
        <span className="size-1.5 rounded-full bg-site-accent" aria-hidden="true" /> Live
      </span>
    );
  }
  if (status === 'SHIPPED') return <Badge variant="panel">Shipped</Badge>;
  if (status === 'PROTOTYPE') {
    return (
      <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-amber-300">
        Prototype
      </span>
    );
  }
  if (status === 'ARCHIVED') return <Badge variant="panel">Archived</Badge>;
  return <Badge variant="panel">{status}</Badge>;
}

export function ProjectCard({ project, className }: { project: ProjectCardData; className?: string }) {
  const liveUrl = project.liveUrl && !/trycloudflare\.com/i.test(project.liveUrl) ? project.liveUrl : null;
  return (
    <article className={cn('group flex h-full flex-col', className)}>
      <Link
        href={`/projects/${project.slug}`}
        className="relative block aspect-[16/10] overflow-hidden rounded-lg border border-site-line bg-site-panel transition-colors hover:border-site-accent/50"
        tabIndex={-1}
        aria-hidden="true"
      >
        {project.screenshotUrl ? (
          <Image
            src={project.screenshotUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw"
            className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <ProjectCover
            title={project.title}
            category={project.category}
            seed={project.slug}
            repoPath={project.githubRepo}
            tech={project.techStack}
            className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-4">
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-site-accent">{project.category}</span>
          <StatusBadge status={project.status} />
          {project.year ? <span className="font-mono text-[11.5px] text-site-muted">{project.year}</span> : null}
        </p>

        <h3 className="site-heading mt-2 text-[22px] leading-[1.2] text-site-ink">
          <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-site-accent-2">
            {project.title}
          </Link>
        </h3>
        <p className="mt-1.5 text-[14.5px] leading-snug text-site-ink2">{project.tagline}</p>

        <p className="mt-3 line-clamp-3 text-[14.5px] leading-[1.65] text-site-muted">{project.summary}</p>

        <p className="mt-4 flex flex-wrap gap-x-2 gap-y-1 font-mono text-[11.5px] text-site-muted">
          {project.techStack.slice(0, 5).map((t, i) => (
            <span key={t}>
              {i > 0 ? <span className="mr-2 text-site-muted/50" aria-hidden="true">·</span> : null}
              {t}
            </span>
          ))}
          {project.techStack.length > 5 ? <span>+{project.techStack.length - 5}</span> : null}
        </p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5 text-xs text-site-muted">
          <span className="flex min-w-0 items-center gap-3">
            {project.language ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full" style={{ background: languageColor(project.language) }} aria-hidden="true" />
                {project.language}
              </span>
            ) : null}
            {project.pushedAt ? <span className="truncate">Updated {relativeTime(project.pushedAt)}</span> : null}
            {project.apkCount ? (
              <span className="inline-flex items-center gap-1 font-medium text-site-ink2">
                <Download className="size-3.5" aria-hidden="true" /> {project.apkCount} APK{project.apkCount === 1 ? '' : 's'}
              </span>
            ) : null}
          </span>
          <span className="flex shrink-0 items-center gap-3 border-t border-site-line2 pt-3 sm:border-t-0 sm:pt-0">
            {liveUrl ? (
              <a href={liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-site-accent transition-colors hover:text-site-ink">
                Live <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            ) : null}
            <Link href={`/projects/${project.slug}`} className="inline-flex items-center gap-1 font-semibold text-site-accent transition-colors hover:text-site-ink">
              Case study <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </span>
        </div>
      </div>
    </article>
  );
}

export function metaLine(pushedAt?: Date | string | null) {
  return pushedAt ? formatDate(pushedAt) : '—';
}
