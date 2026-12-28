import 'server-only';
import { buildAppCatalog } from './apps';
import { getCertificates, getExperienceItems, getPublicApkRows, getPublishedProjects, getSkillCategories } from './queries';
import { cvHref, getSettings } from './settings';
import { siteUrl } from './site';
import { projectCommand } from './terminal';

function month(value: string | null | undefined): string {
  if (!value) return 'Present';
  return value;
}

export async function buildAssistantKnowledge(): Promise<string> {
  const [settings, projects, experience, skills, certificates, apkRows] = await Promise.all([
    getSettings(),
    getPublishedProjects(),
    getExperienceItems(),
    getSkillCategories(),
    getCertificates(),
    getPublicApkRows(),
  ]);
  const apps = buildAppCatalog(apkRows);
  const L: string[] = [];
  const push = (s = '') => L.push(s);

  push('PROFILE');
  push(`Name: ${settings.display_name}`);
  push(`Role: ${settings.role_title}`);
  push(`Location: ${settings.location}`);
  push(`Availability: ${settings.availability}`);
  push(`Summary: ${settings.site_tagline}`);
  push(`Email: ${settings.contact_email}`);
  if (settings.phone) push(`Phone: ${settings.phone}`);
  if (settings.github_username) push(`GitHub: https://github.com/${settings.github_username}`);
  if (settings.linkedin_url) push(`LinkedIn: ${settings.linkedin_url}`);
  push(`Website: ${siteUrl}`);
  push(`CV (generated PDF): ${siteUrl}${cvHref(settings)}`);
  push();

  push(`EXPERIENCE (${experience.length} published records)`);
  const allIndependent = experience.length > 0 && experience.every((e) => e.kind !== 'employment');
  if (allIndependent) push('All published records are independent (self-directed) product work. No employment records are published.');
  for (const e of experience) {
    push(`- ${e.role} — ${e.organization} (${month(e.startDate)} to ${month(e.endDate)}) [kind: ${e.kind}]${e.url ? ` ${e.url}` : ''}`);
    if (e.summary) push(`  ${e.summary}`);
    for (const h of e.highlights.slice(0, 4)) push(`  - ${h}`);
  }
  if (experience.length === 0) push('(none published)');
  push();

  push(`PUBLISHED PROJECTS (${projects.length})`);
  for (const p of projects) {
    const cmd = projectCommand(p.slug);
    push(`## ${p.title}`);
    push(`slug: ${p.slug} | terminal command: ${cmd.command} | status: ${p.status} | year: ${p.year ?? 'n/a'} | category: ${p.category}${p.featured ? ' | featured' : ''}`);
    if (p.role) push(`role: ${p.role}`);
    push(`tagline: ${p.tagline}`);
    push(`summary: ${p.summary}`);
    if (p.description) push(`description: ${p.description.replace(/\s+/g, ' ').slice(0, 700)}`);
    if (p.features.length) {
      push('features:');
      for (const f of p.features.slice(0, 7)) push(`- ${f}`);
    }
    if (p.techStack.length) push(`technologies: ${p.techStack.join(', ')}`);
    push(`case study: ${siteUrl}/projects/${p.slug}`);
    const live = p.liveUrl && !/trycloudflare\.com/i.test(p.liveUrl) ? p.liveUrl : null;
    push(`live demo: ${live ? `${live}${p.liveNote ? ` (${p.liveNote})` : ''}` : 'none publicly linked'}`);
    const repo = p.repoUrl ?? (p.githubRepo ? `https://github.com/${p.githubRepo}` : null);
    push(`repository: ${repo ?? 'none'}`);
    push();
  }
  if (projects.length === 0) {
    push('(none published)');
    push();
  }

  push(`ANDROID APPS (${apps.length} app lines, ${apkRows.length} published APK builds)`);
  for (const a of apps) {
    push(
      `- ${a.name}: ${a.tagline} | latest ${a.latest.versionName ?? 'n/a'}${a.latestDate ? ` (${a.latestDate.slice(0, 10)})` : ''} | ${a.builds.length} builds | app page: ${siteUrl}/android/${a.slug} | releases: ${a.repoUrl}`,
    );
  }
  if (apps.length === 0) push('(none published)');
  push('The Android library spans QR attendance apps for schools (StudentCore / Warka Academy, YMS Academy campuses, SOA branches, Sena Yerosen Academy, SchoolLink) plus AUREVIA Mobile and early HotelOrder / Robusta Coffee prototypes.');
  push();

  push('SKILLS');
  for (const cat of skills) push(`- ${cat.name}: ${cat.skills.map((s) => s.name).join(', ')}`);
  if (skills.length === 0) push('(none published)');
  push();

  push(`CERTIFICATES (${certificates.length} published)`);
  const verified = certificates.filter((c) => Boolean(c.credentialUrl));
  push(`${verified.length} of ${certificates.length} have a public verification link. Archive: ${siteUrl}/certificates`);
  for (const c of certificates.slice(0, 9)) {
    push(`- ${c.title} — ${c.issuer}${c.issuedAt ? ` (${c.issuedAt.toISOString().slice(0, 10)})` : ''}${c.credentialUrl ? ' [verifiable]' : ''}`);
  }
  push();

  push('NOTES');
  push('- "Aderax" is NOT a registered project in this portfolio: there is no Aderax project, case study, repository or link in the data. If a visitor asks for Aderax, say plainly that no Aderax project is registered here and suggest the registered school work instead (School APKs, SchoolLink, Student Bridge).');
  push('- Experience: do not invent employment. The published records are independent product work.');
  push('- Never invent URLs, numbers, employers, dates or credentials that are not listed above.');

  return L.join('\n');
}
