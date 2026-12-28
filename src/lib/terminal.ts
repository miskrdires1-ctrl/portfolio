import type { AppEntry } from './apps';
import { formatDate, formatMonth } from './utils';

/* ------------------------------------------------------------------ types */

export type Seg =
  | { t: 'text'; v: string }
  | { t: 'link'; href: string; label: string }
  | { t: 'cmd'; v: string }
  | { t: 'chip'; href: string; label: string; icon?: 'open' | 'live' | 'github' }
  | { t: 'action'; action: 'copy'; value: string; label: string };

export type Tone = 'default' | 'muted' | 'ok' | 'warn' | 'err' | 'accent' | 'head' | 'echo';

export type OutLine = { tone?: Tone; segs: Seg[] };

export type TerminalProject = {
  command: string;
  aliases: string[];
  slug: string;
  shortTitle: string;
  fullTitle: string;
  tagline: string;
  summary: string;
  status: string;
  year: number | null;
  category: string;
  role: string | null;
  tech: string[];
  features: string[];
  repoUrl: string | null;
  liveUrl: string | null;
  liveLabel: string | null;
  liveNote: string | null;
  caseUrl: string;
  relatedAppSlug: string | null;
  featured: boolean;
};

export type TerminalApp = {
  slug: string;
  name: string;
  tagline: string;
  description: string[];
  latestVersion: string | null;
  latestDate: string | null;
  buildCount: number;
  packages: string[];
  pageUrl: string;
  releasesUrl: string | null;
};

export type TerminalExperience = {
  kind: string;
  role: string;
  organization: string;
  startDate: string;
  endDate: string | null;
  summary: string;
  highlights: string[];
  url: string | null;
};

export type TerminalData = {
  profile: {
    name: string;
    role: string;
    tagline: string;
    location: string;
    city: string;
    email: string;
    phone: string;
    github: string;
    githubUrl: string;
    linkedinUrl: string;
    availability: string;
  };
  projects: TerminalProject[];
  apps: TerminalApp[];
  experience: TerminalExperience[];
  skills: { name: string; items: string[] }[];
  certificates: { total: number; verified: number; items: { title: string; issuer: string; year: string | null }[] };
  counts: { projects: number; live: number; apps: number; apks: number; certificates: number };
  cvHref: string;
};

/* ---------------------------------------------------------------- builders */

export type TerminalSettingsInput = {
  display_name: string;
  role_title: string;
  site_tagline: string;
  location: string;
  contact_email: string;
  phone: string;
  github_username: string;
  linkedin_url: string;
  availability: string;
};

export type TerminalProjectInput = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  status: string;
  year: number | null;
  category: string;
  role: string | null;
  techStack: string[];
  features: string[];
  githubRepo: string | null;
  repoUrl: string | null;
  liveUrl: string | null;
  liveLabel: string | null;
  liveNote: string | null;
  featured: boolean;
};

const PROJECT_COMMANDS: Record<string, { command: string; aliases: string[]; relatedAppSlug?: string }> = {
  'student-bridge': { command: 'studentbridge', aliases: ['studentbridge', 'student-bridge', 'student bridge'] },
  aurevia: { command: 'aurevia', aliases: ['aurevia', 'aurevia erp'] },
  'school-apks': { command: 'schoolapks', aliases: ['schoolapks', 'school-apks', 'school apks'] },
  nexora: { command: 'nexora', aliases: ['nexora'] },
  'schoollink-admin': { command: 'schoollink', aliases: ['schoollink', 'school-link'], relatedAppSlug: 'schoollink' },
  docintel: { command: 'docintel', aliases: ['docintel', 'doc-intel'] },
  'my-projects': { command: 'myprojects', aliases: ['myprojects', 'my-projects'] },
  'silicon-labs-checklist': { command: 'checklist', aliases: ['checklist', 'siliconlabs', 'silicon labs'] },
  'aurevia-prototypes': { command: 'prototypes', aliases: ['prototypes', 'hotelorder', 'robusta'] },
};

export function projectCommand(slug: string): { command: string; aliases: string[]; relatedAppSlug?: string } {
  const mapped = PROJECT_COMMANDS[slug];
  if (mapped) return mapped;
  const command = slug.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'project';
  return { command, aliases: [slug, command] };
}

export function buildTerminalData(args: {
  settings: TerminalSettingsInput;
  projects: TerminalProjectInput[];
  experience: TerminalExperience[];
  skills: { name: string; items: string[] }[];
  certificates: { total: number; verified: number; items: { title: string; issuer: string; year: string | null }[] };
  apps: AppEntry[];
  apkCount: number;
  cvHref: string;
}): TerminalData {
  const s = args.settings;
  const projects: TerminalProject[] = args.projects.map((p) => {
    const cmd = projectCommand(p.slug);
    const live = p.liveUrl && !/trycloudflare\.com/i.test(p.liveUrl) ? p.liveUrl : null;
    const repo = p.repoUrl ?? (p.githubRepo ? `https://github.com/${p.githubRepo}` : null);
    return {
      command: cmd.command,
      aliases: cmd.aliases,
      slug: p.slug,
      shortTitle: p.title.split(' — ')[0],
      fullTitle: p.title,
      tagline: p.tagline,
      summary: p.summary,
      status: p.status,
      year: p.year,
      category: p.category,
      role: p.role,
      tech: p.techStack,
      features: p.features,
      repoUrl: repo,
      liveUrl: live,
      liveLabel: p.liveLabel,
      liveNote: live ? p.liveNote : null,
      caseUrl: `/projects/${p.slug}`,
      relatedAppSlug: cmd.relatedAppSlug ?? null,
      featured: p.featured,
    };
  });
  const apps: TerminalApp[] = args.apps.map((a) => ({
    slug: a.slug,
    name: a.name,
    tagline: a.tagline,
    description: a.description.slice(0, 3),
    latestVersion: a.latest.versionName ?? null,
    latestDate: a.latestDate,
    buildCount: a.builds.length,
    packages: a.packages,
    pageUrl: `/android/${a.slug}`,
    releasesUrl: /^https?:\/\//i.test(a.repoUrl) ? a.repoUrl : null,
  }));
  return {
    profile: {
      name: s.display_name,
      role: s.role_title,
      tagline: s.site_tagline,
      location: s.location,
      city: s.location.split(',')[0].trim(),
      email: s.contact_email,
      phone: s.phone,
      github: s.github_username,
      githubUrl: s.github_username ? `https://github.com/${s.github_username}` : '',
      linkedinUrl: s.linkedin_url,
      availability: s.availability,
    },
    projects,
    apps,
    experience: args.experience,
    skills: args.skills,
    certificates: args.certificates,
    counts: {
      projects: projects.length,
      live: projects.filter((p) => Boolean(p.liveUrl)).length,
      apps: apps.length,
      apks: args.apkCount,
      certificates: args.certificates.total,
    },
    cvHref: args.cvHref,
  };
}

/* --------------------------------------------------------------- primitives */

const tx = (v: string): Seg => ({ t: 'text', v });
const blank = (): OutLine => ({ tone: 'default', segs: [tx('\u00A0')] });
const cmd = (v: string): Seg => ({ t: 'cmd', v });

function range(start: string, end: string | null): string {
  return `${formatMonth(start)} — ${formatMonth(end)}`;
}

export function projectChips(p: TerminalProject): Seg[] {
  const out: Seg[] = [{ t: 'chip', href: p.caseUrl, label: 'Open case study', icon: 'open' }];
  if (p.liveUrl) out.push({ t: 'chip', href: p.liveUrl, label: p.liveLabel || 'Live demo', icon: 'live' });
  if (p.repoUrl) out.push({ t: 'chip', href: p.repoUrl, label: 'GitHub repository', icon: 'github' });
  return out;
}

export function normalizeToken(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

export function findProject(data: TerminalData, raw: string): TerminalProject | null {
  const n = normalizeToken(raw);
  if (!n) return null;
  return (
    data.projects.find(
      (p) =>
        normalizeToken(p.command) === n ||
        normalizeToken(p.slug) === n ||
        p.aliases.some((a) => normalizeToken(a) === n),
    ) ?? null
  );
}

export function findApp(data: TerminalData, slug: string): TerminalApp | null {
  return data.apps.find((a) => a.slug === slug) ?? null;
}

/* ----------------------------------------------------------------- commands */

export function commandWelcome(data: TerminalData): OutLine[] {
  const p = data.profile;
  return [
    { tone: 'head', segs: [tx(`${p.name} — ${p.role}`)] },
    { tone: 'muted', segs: [tx(`${p.location}${p.github ? ` · github.com/${p.github}` : ''}${p.availability ? ` · ${p.availability}` : ''}`)] },
    blank(),
    { tone: 'default', segs: [tx('Interactive terminal — type real commands, or ask questions in plain English.')] },
    blank(),
    { tone: 'default', segs: [tx('Try: '), cmd('help'), tx(' '), cmd('projects'), tx(' '), cmd('skills'), tx(' '), cmd('experience'), tx(' '), cmd('contact'), tx(' '), cmd('cv')] },
    { tone: 'muted', segs: [tx('Or ask: "Who is Miskr Dires?" · "Tell me about Student Bridge" · "What Android apps has he built?"')] },
  ];
}

export function commandHelp(data: TerminalData): OutLine[] {
  const projectCmds = Array.from(new Set(data.projects.map((p) => p.command)));
  const segs: Seg[] = [];
  for (const c of ['help', 'about', 'skills', 'experience', 'projects', 'contact', 'cv', 'home', 'clear']) {
    if (segs.length) segs.push(tx(' '));
    segs.push(cmd(c));
  }
  const pSegs: Seg[] = [];
  const extras = [
    ...projectCmds.filter((c) => !['studentbridge', 'schoollink'].includes(c)),
    'yms',
    'aderax',
  ];
  for (const c of ['studentbridge', 'schoollink', ...extras]) {
    if (pSegs.length) pSegs.push(tx(' '));
    pSegs.push(cmd(c));
  }
  return [
    { tone: 'accent', segs: [tx('CLI commands')] },
    { tone: 'default', segs },
    blank(),
    { tone: 'accent', segs: [tx('Project commands')] },
    { tone: 'default', segs: pSegs },
    { tone: 'muted', segs: [tx('Each project command prints an overview plus links to open the case study, live demo and repository.')] },
    blank(),
    { tone: 'accent', segs: [tx('AI assistant')] },
    {
      tone: 'default',
      segs: [
        tx('Ask anything in plain English — for example "Who is Miskr Dires?", "Tell me about Student Bridge" or "What technologies does he use?". Follow-up questions keep the conversation context.'),
      ],
    },
    blank(),
    { tone: 'accent', segs: [tx('Shortcuts')] },
    { tone: 'muted', segs: [tx('↑ / ↓ browse command history · Tab completes a suggestion · Ctrl+L clears the screen · the ⤢ button expands the terminal')] },
  ];
}

export function commandAbout(data: TerminalData): OutLine[] {
  const p = data.profile;
  const out: OutLine[] = [
    { tone: 'head', segs: [tx(`${p.name} — ${p.role}`)] },
    { tone: 'default', segs: [tx(p.tagline)] },
    blank(),
    { tone: 'default', segs: [tx(`Based in ${p.location}${p.availability ? ` · ${p.availability}` : ''}`)] },
  ];
  if (data.experience.length > 0) {
    out.push(blank(), { tone: 'accent', segs: [tx('Current focus')] });
    for (const e of data.experience.slice(0, 2)) {
      out.push({ tone: 'default', segs: [tx(`  • ${e.role} — ${e.organization} (${range(e.startDate, e.endDate)})`)] });
    }
  }
  out.push(
    blank(),
    {
      tone: 'default',
      segs: [
        tx(`${data.counts.projects} published projects · ${data.counts.live} with a live deployment · ${data.counts.apps} Android app lines · ${data.counts.apks} APK builds.`),
      ],
    },
    blank(),
    { tone: 'default', segs: [tx('Explore: '), cmd('projects'), tx(' '), cmd('skills'), tx(' '), cmd('experience'), tx(' '), cmd('contact')] },
  );
  return out;
}

export function commandSkills(data: TerminalData): OutLine[] {
  const out: OutLine[] = [{ tone: 'head', segs: [tx('Skills by layer')] }];
  for (const cat of data.skills) {
    out.push(blank(), { tone: 'accent', segs: [tx(cat.name)] }, { tone: 'default', segs: [tx(`  ${cat.items.join(' · ')}`)] });
  }
  if (data.skills.length === 0) out.push({ tone: 'muted', segs: [tx('No skills are published yet.')] });
  return out;
}

export function commandExperience(data: TerminalData): OutLine[] {
  const out: OutLine[] = [{ tone: 'head', segs: [tx('Experience')] }];
  if (data.experience.length === 0) {
    out.push({ tone: 'muted', segs: [tx('No experience records are published yet.')] });
    return out;
  }
  const employment = data.experience.filter((e) => e.kind === 'employment');
  const independent = data.experience.filter((e) => e.kind !== 'employment');
  if (employment.length === 0) {
    out.push({
      tone: 'muted',
      segs: [tx('All published records are independent product work — no employment records are published on this portfolio.')],
    });
  }
  const block = (items: TerminalExperience[]) => {
    for (const e of items) {
      out.push(blank());
      out.push({ tone: 'accent', segs: [tx(`▸ ${e.role} — ${e.organization} · ${range(e.startDate, e.endDate)}`)] });
      out.push({ tone: 'default', segs: [tx(`  ${e.summary}`)] });
      for (const h of e.highlights.slice(0, 3)) out.push({ tone: 'default', segs: [tx(`   • ${h}`)] });
      if (e.url) out.push({ tone: 'default', segs: [tx('   '), { t: 'link', href: e.url, label: e.url.replace(/^https?:\/\//, '').replace(/\/$/, '') }] });
    }
  };
  if (employment.length > 0) {
    out.push(blank(), { tone: 'accent', segs: [tx('Employment')] });
    block(employment);
    out.push(blank(), { tone: 'accent', segs: [tx('Independent product work')] });
    block(independent);
  } else {
    block(independent);
  }
  return out;
}

export function commandProjects(data: TerminalData): OutLine[] {
  const out: OutLine[] = [{ tone: 'head', segs: [tx(`Published projects (${data.projects.length})`)] }];
  for (const p of data.projects) {
    out.push(blank());
    out.push({
      tone: 'default',
      segs: [cmd(p.command), tx(`  ${p.fullTitle}`), tx(`  · ${p.status}${p.year ? ` ${p.year}` : ''}`)],
    });
    out.push({ tone: 'muted', segs: [tx(`   ${p.tagline}`)] });
  }
  if (data.projects.length === 0) out.push({ tone: 'muted', segs: [tx('No projects are published yet.')] });
  else out.push(blank(), { tone: 'muted', segs: [tx('Run a project command for details and links, e.g. '), cmd('studentbridge'), tx('.')] });
  return out;
}

export function projectAnswer(data: TerminalData, p: TerminalProject): OutLine[] {
  const out: OutLine[] = [];
  out.push({ tone: 'head', segs: [tx(p.fullTitle)] });
  out.push({
    tone: p.status.toUpperCase() === 'LIVE' ? 'ok' : 'accent',
    segs: [tx([p.status, p.year ? String(p.year) : null, p.category].filter(Boolean).join(' · '))],
  });
  out.push(blank(), { tone: 'default', segs: [tx(p.summary)] });
  if (p.features.length > 0) {
    out.push(blank(), { tone: 'accent', segs: [tx('Main features')] });
    for (const f of p.features.slice(0, 6)) out.push({ tone: 'default', segs: [tx(`  • ${f}`)] });
  }
  if (p.tech.length > 0) {
    out.push(blank(), { tone: 'accent', segs: [tx('Technologies')] }, { tone: 'default', segs: [tx(`  ${p.tech.join(' · ')}`)] });
  }
  if (p.role) {
    out.push(blank(), { tone: 'accent', segs: [tx('Contribution')] }, { tone: 'default', segs: [tx(`  ${p.role}`)] });
  }
  if (p.liveUrl && p.liveNote) {
    out.push(blank(), { tone: 'muted', segs: [tx(`Live deployment: ${p.liveNote}`)] });
  }
  const chips = projectChips(p);
  const app = p.relatedAppSlug ? findApp(data, p.relatedAppSlug) : null;
  if (app) chips.splice(1, 0, { t: 'chip', href: app.pageUrl, label: `${app.name} Android app`, icon: 'open' });
  out.push(blank(), { tone: 'default', segs: chips });
  return out;
}

export function ymsAnswer(data: TerminalData): OutLine[] {
  const app = findApp(data, 'yms-academy');
  const fallback = data.projects.find((p) => p.slug === 'school-apks') ?? null;
  if (!app) {
    if (fallback) return projectAnswer(data, fallback);
    return [{ tone: 'warn', segs: [tx('No YMS Academy app is published on this portfolio right now.')] }];
  }
  const out: OutLine[] = [{ tone: 'head', segs: [tx(`${app.name} — QR attendance app`)] }];
  out.push({ tone: 'default', segs: [tx(app.tagline)] });
  for (const d of app.description) out.push(blank(), { tone: 'default', segs: [tx(d)] });
  out.push(
    blank(),
    {
      tone: 'muted',
      segs: [
        tx(
          `Release line: ${app.buildCount} published build${app.buildCount === 1 ? '' : 's'} · latest ${app.latestVersion ?? '—'}${
            app.latestDate ? ` (${formatDate(app.latestDate)})` : ''
          }${app.packages.length ? ` · ${app.packages.join(', ')}` : ''}`,
        ),
      ],
    },
    blank(),
  );
  const chips: Seg[] = [{ t: 'chip', href: app.pageUrl, label: 'Open YMS Academy app', icon: 'open' }];
  if (fallback) chips.push({ t: 'chip', href: fallback.caseUrl, label: 'School APKs case study', icon: 'open' });
  if (app.releasesUrl) chips.push({ t: 'chip', href: app.releasesUrl, label: 'GitHub release', icon: 'github' });
  out.push({ tone: 'default', segs: chips });
  return out;
}

export function aderaxAnswer(data: TerminalData): OutLine[] {
  return [
    { tone: 'warn', segs: [tx('No Aderax project is registered on this portfolio.')] },
    blank(),
    {
      tone: 'default',
      segs: [tx('There is no published project, case study or repository link named "Aderax" in the portfolio data, so no link is shown here.')],
    },
    blank(),
    { tone: 'default', segs: [tx('Registered school work: '), cmd('schoolapks'), tx(' and '), cmd('schoollink'), tx('. All projects: '), cmd('projects')] },
  ];
}

export function commandContact(data: TerminalData): OutLine[] {
  const p = data.profile;
  const out: OutLine[] = [{ tone: 'head', segs: [tx('Contact')] }];
  const row = (label: string, segs: Seg[]) => out.push({ tone: 'default', segs: [tx(`  ${label.padEnd(10)} `), ...segs] });
  if (p.email) {
    row('Email', [
      { t: 'link', href: `mailto:${p.email}`, label: p.email },
      tx('  '),
      { t: 'action', action: 'copy', value: p.email, label: 'Copy email' },
    ]);
  }
  if (p.phone) {
    row('Phone', [
      { t: 'link', href: `tel:${p.phone.replace(/\s+/g, '')}`, label: p.phone },
      tx('  '),
      { t: 'action', action: 'copy', value: p.phone, label: 'Copy phone' },
    ]);
  }
  if (p.location) row('Location', [tx(p.location)]);
  if (p.githubUrl) row('GitHub', [{ t: 'link', href: p.githubUrl, label: `github.com/${p.github}` }]);
  if (p.linkedinUrl) row('LinkedIn', [{ t: 'link', href: p.linkedinUrl, label: p.linkedinUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') }]);
  const chips: Seg[] = [{ t: 'chip', href: '/contact', label: 'Open contact page', icon: 'open' }];
  if (p.email) chips.push({ t: 'chip', href: `mailto:${p.email}`, label: 'Email me', icon: 'open' });
  out.push(blank(), { tone: 'default', segs: chips });
  return out;
}

/* ----------------------------------------------------- offline assistant */

export type LocalMemory = { topic?: string };
export type LocalAnswer = { lines: OutLine[]; memory?: LocalMemory };

function hasProjectMention(data: TerminalData, q: string): TerminalProject | null {
  for (const p of data.projects) {
    for (const a of p.aliases) {
      const alias = a.toLowerCase();
      if (alias.length < 4) continue;
      if (q.includes(alias)) return p;
    }
  }
  const hints: [RegExp, string][] = [
    [/\b(hotel management|hotel order|restaurant|hospitality|hotel erp)\b/, 'aurevia'],
    [/\b(document (ai|intelligence|processing|extraction)|invoice|receipt|ocr)\b/, 'docintel'],
    [/\b(silicon labs|onboarding checklist)\b/, 'silicon-labs-checklist'],
    [/\b(prototype|prototypes|hotelorder|robusta)\b/, 'aurevia-prototypes'],
    [/\b(earlier deployment|previous version|old student bridge|snapshot)\b/, 'my-projects'],
    [/\b(qr attendance|attendance app|attendance system|school apps?|school apks?)\b/, 'school-apks'],
    [/\bschool link\b/, 'schoollink-admin'],
    [/\b(nexora)\b/, 'nexora'],
  ];
  for (const [re, slug] of hints) {
    if (re.test(q)) {
      const p = data.projects.find((x) => x.slug === slug);
      if (p) return p;
    }
  }
  return null;
}

function findAppMention(data: TerminalData, q: string): TerminalApp | null {
  for (const a of data.apps) {
    const cands = [a.name.toLowerCase(), a.slug.replace(/-/g, ' '), a.slug, ...a.packages.map((p) => p.toLowerCase())];
    for (const c of cands) {
      if (c.length >= 4 && q.includes(c)) return a;
    }
  }
  return null;
}

function appAnswer(data: TerminalData, app: TerminalApp): OutLine[] {
  const out: OutLine[] = [{ tone: 'head', segs: [tx(`${app.name} — Android app`)] }];
  out.push({ tone: 'default', segs: [tx(app.tagline)] });
  for (const d of app.description) out.push(blank(), { tone: 'default', segs: [tx(d)] });
  out.push(
    blank(),
    {
      tone: 'muted',
      segs: [
        tx(
          `Release line: ${app.buildCount} published build${app.buildCount === 1 ? '' : 's'} · latest ${app.latestVersion ?? '—'}${
            app.latestDate ? ` (${formatDate(app.latestDate)})` : ''
          }`,
        ),
      ],
    },
    blank(),
  );
  const chips: Seg[] = [{ t: 'chip', href: app.pageUrl, label: `Open ${app.name} app`, icon: 'open' }];
  if (app.releasesUrl) chips.push({ t: 'chip', href: app.releasesUrl, label: 'GitHub release', icon: 'github' });
  out.push({ tone: 'default', segs: chips });
  return out;
}

function softwareAnswer(data: TerminalData): OutLine[] {
  const out: OutLine[] = [{ tone: 'head', segs: [tx(`Software Miskr has built — ${data.projects.length} published projects`)] }];
  for (const p of data.projects) {
    out.push({ tone: 'default', segs: [cmd(p.command), tx(` — ${p.tagline}`)] });
  }
  out.push(blank(), { tone: 'muted', segs: [tx('Run any command above for details, or '), cmd('projects'), tx(' for the full index.')] });
  return out;
}

function featuredAnswer(data: TerminalData): OutLine[] {
  const featured = data.projects.filter((p) => p.featured).slice(0, 4);
  const list = featured.length ? featured : data.projects.slice(0, 3);
  const out: OutLine[] = [{ tone: 'head', segs: [tx('Featured projects')] }];
  for (const p of list) {
    out.push(blank(), { tone: 'accent', segs: [cmd(p.command), tx(`  ${p.fullTitle} — ${p.status}${p.year ? ` ${p.year}` : ''}`)] });
    out.push({ tone: 'default', segs: [tx(p.summary)] });
    out.push({ tone: 'default', segs: projectChips(p) });
  }
  return out;
}

function topicTechAnswer(p: TerminalProject): OutLine[] {
  const out: OutLine[] = [{ tone: 'head', segs: [tx(`${p.shortTitle} — technologies`)] }];
  if (p.tech.length) out.push({ tone: 'default', segs: [tx(`  ${p.tech.join(' · ')}`)] });
  else out.push({ tone: 'muted', segs: [tx('No technology list is published for this project.')] });
  out.push(blank(), { tone: 'default', segs: [tx('More: '), cmd(p.command), tx(' '), ...projectChips(p)] });
  return out;
}

function topicFeaturesAnswer(p: TerminalProject): OutLine[] {
  const out: OutLine[] = [{ tone: 'head', segs: [tx(`${p.shortTitle} — what it does`)] }];
  out.push({ tone: 'default', segs: [tx(p.tagline)] });
  if (p.features.length) {
    out.push(blank(), { tone: 'accent', segs: [tx('Main features')] });
    for (const f of p.features.slice(0, 5)) out.push({ tone: 'default', segs: [tx(`  • ${f}`)] });
  }
  out.push(blank(), { tone: 'default', segs: [cmd(p.command), tx(`${p.tech.length ? ` · ${p.tech.slice(0, 6).join(', ')}` : ''} `), ...projectChips(p)] });
  return out;
}

function topicLinksAnswer(p: TerminalProject): OutLine[] {
  const out: OutLine[] = [{ tone: 'head', segs: [tx(`${p.shortTitle} — links`)] }];
  if (p.liveUrl) {
    out.push({ tone: 'ok', segs: [tx(`  Live: ${p.liveUrl}${p.liveNote ? ` — ${p.liveNote}` : ''}`)] });
  } else {
    out.push({ tone: 'muted', segs: [tx('  Live demo: no public live link is published for this project.')] });
  }
  out.push({ tone: 'default', segs: [tx(`  Repository: ${p.repoUrl ?? 'no public repository link'}`)] });
  out.push({ tone: 'default', segs: [tx(`  Case study: ${p.caseUrl}`)] });
  out.push(blank(), { tone: 'default', segs: projectChips(p) });
  return out;
}

function topicRepoAnswer(p: TerminalProject): OutLine[] {
  if (p.repoUrl) {
    return [
      { tone: 'head', segs: [tx(`${p.shortTitle} — repository`)] },
      { tone: 'default', segs: [tx(`  `), { t: 'link', href: p.repoUrl, label: p.repoUrl }] },
      blank(),
      { tone: 'default', segs: projectChips(p) },
    ];
  }
  return [
    { tone: 'head', segs: [tx(`${p.shortTitle} — repository`)] },
    { tone: 'muted', segs: [tx('  No public repository link is published for this project.')] },
    blank(),
    { tone: 'default', segs: projectChips(p) },
  ];
}

function qrAnswer(data: TerminalData): OutLine[] {
  const apks = data.projects.find((p) => p.slug === 'school-apks');
  const bridge = data.projects.find((p) => p.slug === 'student-bridge');
  const out: OutLine[] = [{ tone: 'head', segs: [tx('QR attendance & student identification')] }];
  if (apks) {
    out.push(blank(), { tone: 'accent', segs: [tx('▸ School APKs — QR attendance Android apps')] });
    out.push({ tone: 'default', segs: [tx(apks.summary)] });
    for (const f of apks.features.slice(0, 3)) out.push({ tone: 'default', segs: [tx(`  • ${f}`)] });
    out.push({ tone: 'default', segs: [cmd(apks.command)] });
    out.push({ tone: 'default', segs: projectChips(apks) });
  }
  if (bridge) {
    out.push(blank(), { tone: 'accent', segs: [tx('▸ Student Bridge — student ID card production')] });
    out.push({ tone: 'default', segs: [tx(bridge.summary)] });
    out.push({ tone: 'default', segs: [cmd(bridge.command)] });
    out.push({ tone: 'default', segs: projectChips(bridge) });
  }
  return out;
}

function cloudAnswer(data: TerminalData): OutLine[] {
  const cat = data.skills.find((s) => /cloud|devops|infra/i.test(s.name));
  const out: OutLine[] = [{ tone: 'head', segs: [tx('Cloud, data & DevOps')] }];
  if (cat) out.push({ tone: 'default', segs: [tx(cat.items.join(' · '))] });
  out.push(
    blank(),
    { tone: 'accent', segs: [tx('Where it shows up in the projects')] },
    { tone: 'default', segs: [tx('  • Student Bridge — Cloudflare Pages deploy, Cloudflare Workers, live on Vercel')] },
    { tone: 'default', segs: [tx('  • DocIntel — Cloudflare R2 storage for uploads, live on Vercel')] },
    { tone: 'default', segs: [tx('  • Nexora — Docker Compose stack (PostgreSQL, MySQL, API, web) and GitHub Actions CI/CD')] },
    blank(),
    { tone: 'default', segs: [cmd('studentbridge'), tx(' '), cmd('docintel'), tx(' '), cmd('nexora'), tx(' '), cmd('skills')] },
  );
  return out;
}

function androidAnswer(data: TerminalData): OutLine[] {
  const out: OutLine[] = [
    { tone: 'head', segs: [tx(`Android applications — ${data.apps.length} app lines, ${data.counts.apks} published APK builds`)] },
  ];
  if (data.apps.length === 0) {
    out.push({ tone: 'muted', segs: [tx('No Android builds are published yet.')] });
    return out;
  }
  for (const a of data.apps) {
    out.push(
      blank(),
      { tone: 'accent', segs: [tx(`▸ ${a.name}`)] },
      { tone: 'muted', segs: [tx(`  latest ${a.latestVersion ?? '—'}${a.latestDate ? ` · ${formatDate(a.latestDate)}` : ''} · ${a.buildCount} build${a.buildCount === 1 ? '' : 's'}`)] },
      { tone: 'default', segs: [tx(`  ${a.tagline}`)] },
    );
  }
  const appChips: Seg[] = data.apps.slice(0, 7).map((a) => ({ t: 'chip', href: a.pageUrl, label: a.name, icon: 'open' }));
  out.push(blank(), { tone: 'default', segs: [{ t: 'chip', href: '/android', label: 'Open the Android app library', icon: 'open' }, ...appChips] });
  return out;
}

function contactLines(data: TerminalData): OutLine[] {
  return commandContact(data);
}

function skillsBrief(data: TerminalData): OutLine[] {
  const out: OutLine[] = [{ tone: 'head', segs: [tx('Technologies Miskr works with')] }];
  for (const cat of data.skills) out.push({ tone: 'default', segs: [tx(`  ${cat.name}: `), tx(cat.items.join(', '))] });
  out.push(blank(), { tone: 'muted', segs: [tx('Full detail: '), cmd('skills'), tx(' · In production: '), cmd('projects')] });
  return out;
}

function certificatesAnswer(data: TerminalData): OutLine[] {
  const c = data.certificates;
  const out: OutLine[] = [{ tone: 'head', segs: [tx('Certificates')] }];
  if (c.total === 0) {
    out.push({ tone: 'muted', segs: [tx('No certificates are published yet.')] });
    return out;
  }
  out.push({ tone: 'default', segs: [tx(`${c.total} certificates are published — ${c.verified} with a public verification link.`)] });
  for (const it of c.items.slice(0, 4)) {
    out.push({ tone: 'default', segs: [tx(`  • ${it.title} — ${it.issuer}${it.year ? ` (${it.year})` : ''}`)] });
  }
  out.push(blank(), { tone: 'default', segs: [{ t: 'chip', href: '/certificates', label: 'Open certificate archive', icon: 'open' }] });
  return out;
}

function locationAnswer(data: TerminalData): OutLine[] {
  const p = data.profile;
  return [
    { tone: 'head', segs: [tx('Location')] },
    { tone: 'default', segs: [tx(`  Based in ${p.location}.`)] },
    blank(),
    { tone: 'default', segs: [tx('Reach out: '), { t: 'link', href: `mailto:${p.email}`, label: p.email }, tx(' · '), cmd('contact')] },
  ];
}

function availabilityAnswer(data: TerminalData): OutLine[] {
  const p = data.profile;
  const out: OutLine[] = [{ tone: 'head', segs: [tx('Availability')] }];
  out.push(
    p.availability
      ? { tone: 'ok', segs: [tx(`  ${p.availability}`)] }
      : { tone: 'muted', segs: [tx('  No availability note is published; contact Miskr to ask about timing.')] },
  );
  out.push(blank(), { tone: 'default', segs: [cmd('contact'), tx(' '), ...(p.email ? [{ t: 'link' as const, href: `mailto:${p.email}`, label: p.email }] : [])] });
  return out;
}

function educationAnswer(data: TerminalData): OutLine[] {
  const out: OutLine[] = [{ tone: 'head', segs: [tx('Education & credentials')] }];
  out.push({ tone: 'muted', segs: [tx('No formal education records are published on this portfolio.')] });
  if (data.certificates.total > 0) {
    out.push(blank(), { tone: 'default', segs: [tx(`Published credentials are ${data.certificates.total} certificates (${data.certificates.verified} with public verification links):`)] });
    for (const it of data.certificates.items.slice(0, 4)) {
      out.push({ tone: 'default', segs: [tx(`  • ${it.title} — ${it.issuer}${it.year ? ` (${it.year})` : ''}`)] });
    }
  }
  out.push(blank(), { tone: 'default', segs: [{ t: 'chip', href: '/certificates', label: 'Open certificate archive', icon: 'open' }] });
  return out;
}

function liveAnswer(data: TerminalData): OutLine[] {
  const live = data.projects.filter((p) => p.liveUrl);
  const out: OutLine[] = [{ tone: 'head', segs: [tx(`Live deployments — ${live.length} of ${data.counts.projects} published projects`)] }];
  for (const p of live) {
    out.push({
      tone: 'default',
      segs: [cmd(p.command), tx(`  ${p.shortTitle} — `), { t: 'link', href: p.liveUrl as string, label: p.liveUrl as string }],
    });
  }
  if (!live.length) out.push({ tone: 'muted', segs: [tx('No live deployment links are published right now.')] });
  out.push(blank(), { tone: 'muted', segs: [tx('Live links open in a new tab. Case studies: '), cmd('projects')] });
  return out;
}

function whyHireAnswer(data: TerminalData): OutLine[] {
  const p = data.profile;
  const c = data.counts;
  const out: OutLine[] = [{ tone: 'head', segs: [tx(`Why work with ${p.name}`)] }];
  out.push({ tone: 'default', segs: [tx(`  ${p.role} · ${p.location}${p.availability ? ` · ${p.availability}` : ''}`)] });
  out.push(blank());
  out.push({ tone: 'default', segs: [tx(`  • ${p.tagline}`)] });
  out.push(
    { tone: 'default', segs: [tx(`  • ${c.projects} published projects, ${c.live} with a live deployment — from database architecture to production deployment`)] },
  );
  out.push({ tone: 'default', segs: [tx(`  • ${c.apps} Android app lines and ${c.apks} published APK builds for schools and hospitality`)] });
  out.push({ tone: 'default', segs: [tx(`  • ${c.certificates} certificates — ${data.certificates.verified} with a public verification link`)] });
  if (data.skills.length) out.push({ tone: 'default', segs: [tx(`  • Stacks: ${data.skills.map((s) => s.name).join(' · ')}`)] });
  out.push(blank(), { tone: 'default', segs: [{ t: 'chip', href: '/contact', label: 'Open contact page', icon: 'open' }] });
  if (p.email) out.push({ tone: 'default', segs: [{ t: 'chip', href: `mailto:${p.email}`, label: 'Email me', icon: 'open' }] });
  return out;
}

function pricingAnswer(data: TerminalData): OutLine[] {
  return [
    { tone: 'head', segs: [tx('Pricing')] },
    { tone: 'muted', segs: [tx('  No rates or pricing are published on this portfolio.')] },
    { tone: 'default', segs: [tx('  For a quote, reach out directly: '), cmd('contact')] },
    blank(),
    { tone: 'default', segs: [{ t: 'chip', href: '/contact', label: 'Open contact page', icon: 'open' }] },
  ];
}

function githubAnswer(data: TerminalData): OutLine[] {
  const p = data.profile;
  const out: OutLine[] = [{ tone: 'head', segs: [tx('GitHub')] }];
  if (p.githubUrl) out.push({ tone: 'default', segs: [tx('  '), { t: 'link', href: p.githubUrl, label: `github.com/${p.github}` }] });
  const repos = data.projects.filter((x) => x.repoUrl);
  if (repos.length) {
    out.push(blank(), { tone: 'accent', segs: [tx('Repositories linked from the portfolio')] });
    for (const pr of repos) out.push({ tone: 'default', segs: [cmd(pr.command), tx(`  ${pr.shortTitle} — ${pr.repoUrl}`)] });
  }
  out.push(blank(), { tone: 'muted', segs: [tx('Each project command prints its GitHub link. All projects: '), cmd('projects')] });
  if (p.githubUrl) out.push(blank(), { tone: 'default', segs: [{ t: 'chip', href: p.githubUrl, label: 'Open GitHub profile', icon: 'github' }] });
  return out;
}

function unknownQuestion(data: TerminalData): OutLine[] {
  return [
    { tone: 'warn', segs: [tx('I do not have that in the published portfolio data.')] },
    {
      tone: 'muted',
      segs: [tx(`Built-in assistant — I answer from ${data.profile.name}'s published profile, projects, Android apps, skills, experience, certificates and contact details.`)],
    },
    blank(),
    {
      tone: 'default',
      segs: [
        tx('Try: '),
        cmd('about'),
        tx(' '),
        cmd('projects'),
        tx(' '),
        cmd('skills'),
        tx(' '),
        cmd('experience'),
        tx(' '),
        cmd('contact'),
        tx(' — or ask "What has Miskr built?" or "Tell me about Student Bridge".'),
      ],
    },
  ];
}

export function localAnswer(data: TerminalData, rawInput: string, memory: LocalMemory = {}): LocalAnswer {
  const q = rawInput.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
  const has = (re: RegExp) => re.test(q);
  const topicProject = memory.topic ? data.projects.find((p) => p.command === memory.topic) ?? null : null;
  const keep = memory;

  // -- small talk (short inputs only, so real questions are never swallowed)
  if (q.length < 40 && /^(hi|hello|hey|hiya|yo|selam|salam|good (morning|afternoon|evening))\b/.test(q)) {
    return {
      lines: [
        { tone: 'default', segs: [tx(`Hello — this is the terminal assistant for ${data.profile.name}. Type `), cmd('help'), tx(' for commands, or ask a question in plain English.')] },
      ],
      memory: keep,
    };
  }
  if (q.length < 60 && /\b(thanks|thank you|thx|appreciate it)\b/.test(q)) {
    return { lines: [{ tone: 'default', segs: [tx('You are welcome — anything else? '), cmd('help'), tx(' lists everything I can do.')] }], memory: keep };
  }
  if (/^(bye|goodbye|see you|good night|goodnight)\b/.test(q)) {
    return { lines: [{ tone: 'default', segs: [tx(`Goodbye — ${data.profile.email ? `reach ${data.profile.name} at ${data.profile.email} anytime.` : 'come back anytime.'}`)] }], memory: keep };
  }
  if (has(/\b(help|what can you do|which commands|list (the )?commands|how do i use|how to use (this|the terminal))\b/)) {
    return { lines: commandHelp(data), memory: keep };
  }

  // -- follow-ups on the project we were just talking about
  if (topicProject) {
    const ref = has(/\b(it|its|it's|that|this|the project|same|there)\b/);
    if (ref && has(/\b(tech|technolog|stack|built with|made with|framework|librar|written in|language)/)) {
      return { lines: topicTechAnswer(topicProject), memory: { topic: topicProject.command } };
    }
    if (ref && has(/\b(features?|what does it do|how does it work|how it works|capabilit|what can it do|purpose)/)) {
      return { lines: topicFeaturesAnswer(topicProject), memory: { topic: topicProject.command } };
    }
    if (ref && has(/\b(live|demo|try it|links?|url|website|where can i (see|try|open|find)|deployed|online)\b/)) {
      return { lines: topicLinksAnswer(topicProject), memory: { topic: topicProject.command } };
    }
    if (ref && has(/\b(github|repo|repository|source|code)\b/)) {
      return { lines: topicRepoAnswer(topicProject), memory: { topic: topicProject.command } };
    }
    if (ref) {
      return {
        lines: [{ tone: 'muted', segs: [tx(`Continuing from ${topicProject.shortTitle}:`)] }, ...projectAnswer(data, topicProject)],
        memory: { topic: topicProject.command },
      };
    }
  }

  // -- domain intents
  if (has(/\baderax\b/)) return { lines: aderaxAnswer(data), memory: keep };
  if (has(/\b(qr\b|attendance|identification|student id|id cards?|card designer|enrollment)/)) {
    const apks = data.projects.find((p) => p.slug === 'school-apks');
    return { lines: qrAnswer(data), memory: apks ? { topic: apks.command } : keep };
  }
  if (has(/\b(cloud|infrastructure|devops|deploy|hosting|docker|vercel|cloudflare|server)/)) {
    return { lines: cloudAnswer(data), memory: keep };
  }
  if (has(/\b(android|apk|kotlin|mobile apps?\b|apps? (has|did) (he|you))/) || /^(apps|applications|mobile|mobile apps)$/.test(q)) {
    return { lines: androidAnswer(data), memory: keep };
  }
  if (/\byms\b/.test(q) && data.apps.some((a) => a.slug === 'yms-academy')) {
    const apks = data.projects.find((p) => p.slug === 'school-apks');
    return { lines: ymsAnswer(data), memory: apks ? { topic: apks.command } : keep };
  }
  const mentioned = hasProjectMention(data, q);
  if (mentioned) return { lines: projectAnswer(data, mentioned), memory: { topic: mentioned.command } };
  const mentionedApp = findAppMention(data, q);
  if (mentionedApp) return { lines: appAnswer(data, mentionedApp), memory: keep };

  if (has(/\b(why (should|would|to|we|i).{0,18}hire|why hire|strengths?|what makes (him|you) (a )?(good|great)|what can (he|you) bring|why (him|you)\b|good fit)\b/)) {
    return { lines: whyHireAnswer(data), memory: keep };
  }
  if (has(/\b(price|pricing|rates?|cost|costs|budget|quote|how much)\b/)) {
    return { lines: pricingAnswer(data), memory: keep };
  }
  if (has(/\b(where (is|does|are|do)|located|location|based in|which country|what city|timezone|time zone)\b/)) {
    return { lines: locationAnswer(data), memory: keep };
  }
  if (has(/\b(available|availability|open to (work|opportunities|offers)|freelance|freelancing|for hire|looking for work|notice period|start date|can i hire)\b/)) {
    return { lines: availabilityAnswer(data), memory: keep };
  }
  if (has(/\b(education|degree|university|college|studied|study|studies|academic|graduated)\b/)) {
    return { lines: educationAnswer(data), memory: keep };
  }
  if (has(/\b(live (sites?|demos?|links?|deployments?|projects?)|deployed (projects?|sites?|apps?)|what.{0,12}live|in production|try (his|the) (work|apps?|projects?)|online demos?)\b/)) {
    return { lines: liveAnswer(data), memory: keep };
  }
  if (has(/\b(github|source code|repositor(y|ies)|repos?)\b/) && !has(/\b(it|its|that|this|the project)\b/)) {
    return { lines: githubAnswer(data), memory: keep };
  }
  if (has(/\b(certificat|credentials?|awards?|qualification)/)) return { lines: certificatesAnswer(data), memory: keep };
  if (has(/\b(cv|resume|curriculum vitae)\b/)) {
    return {
      lines: [
        { tone: 'default', segs: [tx('The CV is a generated PDF — run '), cmd('cv'), tx(' to download it, or use the Download CV button in the navigation.')] },
        { tone: 'default', segs: [{ t: 'chip', href: data.cvHref, label: 'Download CV (PDF)', icon: 'open' }] },
      ],
      memory: keep,
    };
  }
  if (has(/\b(contact|e-?mail|phone|hire|reach|linkedin|get in touch|talk to)\b/)) return { lines: contactLines(data), memory: keep };
  if (has(/\b(experience|work history|employment|employer|jobs?|career|worked|companies)\b/)) {
    return { lines: commandExperience(data), memory: keep };
  }
  if (has(/\b(technolog|tech stack|skills?|stack|tools?|languages?|frameworks?|what does (he|miskr|you) use|what is (he|miskr|you) good at\b)/)) {
    return { lines: skillsBrief(data), memory: keep };
  }
  if (
    (has(/\b(best|featured|top|favourite|favorite|impressive|strongest)\b/) && has(/\b(project|projects|work|product|products|portfolio)\b/)) ||
    has(/\bshow (me )?(his |your )?(work|projects|portfolio)\b/) ||
    has(/\b(see|view|browse) (me )?(his |your |the )?(work|projects|portfolio)\b/)
  ) {
    return { lines: featuredAnswer(data), memory: keep };
  }
  if (
    has(/\b(what has (he|miskr|you) (built|made|developed)|what (has|did) (he|miskr|you) (build|built|develop|developed|make|made|create|created)|what software|software has|what do you (do|build)|what does (he|miskr) (do|build)|what (is|are) (his|your) projects|how many projects)\b/)
  ) {
    return { lines: softwareAnswer(data), memory: keep };
  }
  if (has(/\b(who is|who's|who are you|who built|about (him|miskr|you|yourself|the developer)|background|introduce|introduction|bio|profile|your name|tell me about (him|miskr|yourself))\b/)) {
    return { lines: commandAbout(data), memory: keep };
  }

  // -- unanswered natural-language questions get a helpful reply instead of "command not found"
  if (
    /\?$/.test(q) ||
    /^(who|what|when|where|why|how|which|can|could|do|does|did|is|are|tell|show|explain|list|any|has|have)\b/.test(q)
  ) {
    return { lines: unknownQuestion(data), memory: keep };
  }
  return { lines: [], memory: keep };
}

/* ------------------------------------------------------------- suggestions */

export function commandList(data: TerminalData): string[] {
  const core = ['help', 'about', 'skills', 'experience', 'projects', 'studentbridge', 'schoollink', 'yms', 'aderax', 'contact', 'cv', 'home', 'clear'];
  const extra = data.projects.map((p) => p.command).filter((c) => !core.includes(c));
  return [...core, ...Array.from(new Set(extra))];
}

export function suggestCommands(data: TerminalData, raw: string, limit = 5): string[] {
  const q = raw.trim().toLowerCase();
  if (!q || /\s/.test(q)) return [];
  return commandList(data)
    .filter((c) => c.startsWith(q) && c !== q)
    .slice(0, limit);
}
