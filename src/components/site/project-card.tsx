import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Download, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { GithubIcon } from '@/components/site/github-icon';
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
  if (status === 'LIVE') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-site-accent/35 bg-site-accent-soft px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-site-accent">
        <span className="size-1.5 rounded-full bg-site-accent" /> Live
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
  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border border-site-line bg-site-panel transition-all duration-300 hover:-translate-y-1 hover:border-site-accent/45 hover:shadow-site',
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
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-site-accent/30 bg-[#040807]/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-site-accent backdrop-blur">
            <Sparkles className="size-3" /> Featured
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">{project.category}</Badge>
          <StatusBadge status={project.status} />
          {project.year ? <span className="ml-auto font-mono text-xs text-site-muted">{project.year}</span> : null}
        </div>

        <h3 className="mt-3 text-[18px] font-semibold tracking-[-0.015em] text-site-ink">
          <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-site-accent">
            {project.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-[13px] font-medium text-site-accent">{project.tagline}</p>
        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-site-ink2">{project.summary}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 5).map((t) => (
            <span key={t} className="rounded-md border border-site-line2 bg-site-panel2 px-2 py-0.5 font-mono text-[11px] text-site-ink2">
              {t}
            </span>
          ))}
          {project.techStack.length > 5 ? (
            <span className="px-1 py-0.5 font-mono text-[11px] text-site-muted">+{project.techStack.length - 5}</span>
          ) : null}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <div className="flex min-w-0 items-center gap-3 text-xs text-site-muted">
            {project.language ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full" style={{ background: languageColor(project.language) }} />
                {project.language}
              </span>
            ) : null}
            {project.pushedAt ? <span className="truncate">Updated {relativeTime(project.pushedAt)}</span> : null}
            {project.apkCount ? (
              <span className="inline-flex items-center gap-1 font-medium text-site-ink2">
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
                className="inline-flex h-8 items-center gap-1 rounded-full border border-site-accent/40 px-3 text-xs font-semibold text-site-accent transition-colors hover:bg-site-accent hover:text-site-accent-ink"
                title="Open the deployed application"
              >
                Live <ArrowUpRight className="size-3.5" />
              </a>
            ) : null}
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex h-8 items-center gap-1 rounded-full bg-site-panel2 px-3 text-xs font-semibold text-site-ink transition-colors hover:bg-site-accent hover:text-site-accent-ink"
            >
              Case study <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export type ShowcaseProject = ProjectCardData & { repoUrl?: string | null };

/** Compact card used in the home page "Featured Projects" grid. */
export function ProjectShowcaseCard({ project }: { project: ShowcaseProject }) {
  const repoLink = project.repoUrl || (project.githubRepo ? `https://github.com/${project.githubRepo}` : null);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-site-line bg-site-panel transition-all duration-300 hover:-translate-y-1 hover:border-site-accent/45 hover:shadow-site">
      <Link href={`/projects/${project.slug}`} className="relative block aspect-[16/10] overflow-hidden border-b border-site-line" tabIndex={-1} aria-hidden="true">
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
        <span className="absolute right-3 top-3">
          <StatusBadge status={project.status} />
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-site-accent">{project.category}</p>
        <h3 className="mt-1.5 text-[18px] font-semibold tracking-[-0.015em] text-site-ink">
          <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-site-accent">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-site-ink2">{project.summary}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 4).map((t) => (
            <span key={t} className="rounded-md border border-site-line2 bg-site-panel2 px-2 py-0.5 font-mono text-[11px] text-site-ink2">
              {t}
            </span>
          ))}
          {project.techStack.length > 4 ? <span className="px-1 py-0.5 font-mono text-[11px] text-site-muted">+{project.techStack.length - 4}</span> : null}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-site-accent px-4 text-[12.5px] font-semibold text-site-accent-ink transition-all hover:brightness-110"
            >
              Live Demo <ArrowUpRight className="size-3.5" />
            </a>
          ) : null}
          {repoLink ? (
            <a
              href={repoLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-site-line bg-site-panel2 px-4 text-[12.5px] font-semibold text-site-ink transition-colors hover:border-site-accent/50"
            >
              <GithubIcon className="size-3.5" /> GitHub
            </a>
          ) : null}
          <Link
            href={`/projects/${project.slug}`}
            className="ml-auto inline-flex items-center gap-1 text-[12.5px] font-semibold text-site-accent transition-colors hover:text-site-ink"
          >
            Details <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function metaLine(pushedAt?: Date | string | null) {
  return pushedAt ? formatDate(pushedAt) : '—';
}
