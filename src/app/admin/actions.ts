'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import {
  clientIp,
  createSession,
  destroySession,
  getAdmin,
  hashIp,
  hashPassword,
  hashToken,
  requireAdmin,
  verifyPassword,
} from '@/lib/auth';
import { publishApkRelease, syncGithub } from '@/lib/github';
import { isApkZip, MAX_APK_BYTES, MAX_IMAGE_BYTES, safeFilename, sha256Hex, sniffImage } from '@/lib/media';
import { setSetting, SETTING_DEFAULTS, type SettingKey } from '@/lib/settings';
import { parseList, parseLines, slugify } from '@/lib/utils';
import type { ActionState } from '@/lib/action-state';

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === 'string' ? v.trim() : '';
}

function fileOf(fd: FormData, key: string): File | null {
  const v = fd.get(key);
  if (v && typeof v === 'object' && 'arrayBuffer' in v && 'size' in v) {
    const f = v as File;
    return f.size > 0 ? f : null;
  }
  return null;
}

function isHttpUrl(v: string): boolean {
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function parseDateInput(v: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(`${v}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function fail(error: string, errors?: Record<string, string>): ActionState {
  return { ok: false, error, errors };
}

async function storeImage(file: File): Promise<{ id: string } | { error: string }> {
  if (file.size > MAX_IMAGE_BYTES) return { error: `Image is ${(file.size / 1024 / 1024).toFixed(1)} MB — the limit is 4 MB.` };
  const buffer = Buffer.from(await file.arrayBuffer());
  const sniffed = sniffImage(buffer);
  if (!sniffed) return { error: 'Unsupported image. Upload a PNG, JPEG or WebP file.' };
  const sha256 = sha256Hex(buffer);
  const media = await prisma.media.create({
    data: { filename: safeFilename(file.name || `image.${sniffed.ext}`), mimeType: sniffed.mime, size: buffer.byteLength, sha256, kind: 'image', data: buffer },
    select: { id: true },
  });
  return media;
}

// ---------------------------------------------------------------------------
// auth
// ---------------------------------------------------------------------------

const loginAttempts = new Map<string, { count: number; first: number }>();
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = str(formData, 'email').toLowerCase();
  const password = typeof formData.get('password') === 'string' ? String(formData.get('password')) : '';
  if (!email || !password) return fail('Enter your email and password.');

  const key = `${email}|${hashIp(await clientIp()) ?? 'local'}`;
  const now = Date.now();
  const attempt = loginAttempts.get(key);
  if (attempt && now - attempt.first < LOGIN_WINDOW_MS && attempt.count >= LOGIN_MAX_ATTEMPTS) {
    return fail('Too many sign-in attempts. Please wait a few minutes and try again.');
  }

  const user = await prisma.adminUser.findUnique({ where: { email } });
  const valid = user ? await verifyPassword(password, user.passwordHash) : false;
  if (!user || !valid) {
    if (!attempt || now - attempt.first >= LOGIN_WINDOW_MS) loginAttempts.set(key, { count: 1, first: now });
    else attempt.count += 1;
    return fail('Invalid email or password.');
  }

  loginAttempts.delete(key);
  await createSession(user.id);
  await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  redirect('/admin');
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect('/admin/login');
}

// ---------------------------------------------------------------------------
// GitHub sync
// ---------------------------------------------------------------------------

export async function syncGithubAction(_prev: ActionState): Promise<ActionState> {
  await requireAdmin();
  const summary = await syncGithub();
  if (!summary.ok) return fail(summary.error || 'GitHub sync failed.');
  const warn = summary.warnings.length > 0 ? ` Warnings: ${summary.warnings.slice(0, 2).join('; ')}` : '';
  revalidatePath('/admin', 'layout');
  return {
    ok: true,
    message: `Synced ${summary.repos} repositories, ${summary.releases} releases and ${summary.assets} APK assets from GitHub in ${(summary.durationMs / 1000).toFixed(1)} s.${warn}`,
  };
}

// ---------------------------------------------------------------------------
// projects
// ---------------------------------------------------------------------------

export async function saveProjectAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, 'id');
  const title = str(formData, 'title');
  const tagline = str(formData, 'tagline');
  const summary = str(formData, 'summary');
  const description = str(formData, 'description');
  const errors: Record<string, string> = {};
  if (title.length < 2) errors.title = 'Title is required.';
  if (tagline.length < 2) errors.tagline = 'Tagline is required.';
  if (summary.length < 10) errors.summary = 'Summary must be at least 10 characters.';
  if (description.length < 20) errors.description = 'Overview must be at least 20 characters.';
  const liveUrl = str(formData, 'liveUrl');
  if (liveUrl && !isHttpUrl(liveUrl)) errors.liveUrl = 'Live URL must start with http:// or https://';
  const repoUrl = str(formData, 'repoUrl');
  if (repoUrl && !isHttpUrl(repoUrl)) errors.repoUrl = 'Repository URL must start with http:// or https://';
  const githubRepo = str(formData, 'githubRepo');
  if (githubRepo && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(githubRepo)) errors.githubRepo = 'Use owner/name format, e.g. miskrdires1-ctrl/aurevia.';
  if (Object.keys(errors).length > 0) return fail('Please fix the highlighted fields.', errors);

  const yearRaw = str(formData, 'year');
  const year = /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : null;
  const sortOrder = Number.parseInt(str(formData, 'sortOrder') || '0', 10) || 0;
  let slug = slugify(str(formData, 'slug') || title);
  if (!slug) slug = 'project';

  const data = {
    title,
    tagline,
    summary,
    description,
    role: str(formData, 'role') || null,
    category: str(formData, 'category') || 'Web App',
    status: str(formData, 'status') || 'SHIPPED',
    year,
    featured: formData.get('featured') === 'on',
    published: formData.get('published') === 'on',
    sortOrder,
    repoUrl: repoUrl || null,
    liveUrl: liveUrl || null,
    liveLabel: str(formData, 'liveLabel') || null,
    liveNote: str(formData, 'liveNote') || null,
    githubRepo: githubRepo || null,
    techStack: parseList(str(formData, 'techStack')),
    features: parseLines(str(formData, 'features')),
    architecture: parseLines(str(formData, 'architecture')),
  };

  try {
    if (id) {
      const clash = await prisma.project.findFirst({ where: { slug, NOT: { id } }, select: { id: true } });
      if (clash) return fail('That slug is already used by another project.', { slug: 'Slug must be unique.' });
      await prisma.project.update({ where: { id }, data: { ...data, slug } });
      revalidatePath('/admin/projects', 'layout');
      return { ok: true, message: 'Project saved.' };
    }
    let candidate = slug;
    for (let n = 2; n < 50; n += 1) {
      const exists = await prisma.project.findUnique({ where: { slug: candidate }, select: { id: true } });
      if (!exists) break;
      candidate = `${slug}-${n}`;
    }
    const created = await prisma.project.create({ data: { ...data, slug: candidate }, select: { id: true } });
    revalidatePath('/admin/projects', 'layout');
    redirect(`/admin/projects/${created.id}?created=1`);
  } catch (err) {
    if (err && typeof err === 'object' && 'digest' in err) throw err;
    console.error('[saveProject]', err);
    return fail('Could not save the project. Check the fields and try again.');
  }
}

export async function deleteProjectAction(id: string): Promise<void> {
  await requireAdmin();
  if (!id) return;
  const shots = await prisma.screenshot.findMany({ where: { projectId: id }, select: { mediaId: true } });
  const mediaIds = shots.map((s) => s.mediaId).filter((m): m is string => Boolean(m));
  await prisma.project.delete({ where: { id } });
  if (mediaIds.length > 0) await prisma.media.deleteMany({ where: { id: { in: mediaIds } } });
  revalidatePath('/admin/projects', 'layout');
  redirect('/admin/projects');
}

export async function uploadScreenshotAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const projectId = str(formData, 'projectId');
  if (!projectId) return fail('Missing project.');
  const caption = str(formData, 'caption').slice(0, 200);
  const externalUrl = str(formData, 'externalUrl');
  const file = fileOf(formData, 'image');
  if (!file && !externalUrl) return fail('Choose an image file or enter an image URL.');
  if (externalUrl && !isHttpUrl(externalUrl)) return fail('Image URL must start with http:// or https://');

  let mediaId: string | null = null;
  if (file) {
    const stored = await storeImage(file);
    if ('error' in stored) return fail(stored.error);
    mediaId = stored.id;
  }
  const last = await prisma.screenshot.findFirst({ where: { projectId }, orderBy: { sortOrder: 'desc' }, select: { sortOrder: true } });
  await prisma.screenshot.create({
    data: { projectId, mediaId, externalUrl: mediaId ? null : externalUrl, caption, sortOrder: (last?.sortOrder ?? -1) + 1 },
  });
  revalidatePath(`/admin/projects/${projectId}`);
  return { ok: true, message: 'Screenshot added. It is now live on the project page.' };
}

export async function deleteScreenshotAction(id: string, projectId: string): Promise<void> {
  await requireAdmin();
  const shot = await prisma.screenshot.findUnique({ where: { id }, select: { mediaId: true } });
  await prisma.screenshot.delete({ where: { id } }).catch(() => undefined);
  if (shot?.mediaId) await prisma.media.delete({ where: { id: shot.mediaId } }).catch(() => undefined);
  revalidatePath(`/admin/projects/${projectId}`);
}

export async function updateScreenshotCaptionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, 'id');
  const projectId = str(formData, 'projectId');
  const caption = str(formData, 'caption').slice(0, 200);
  if (!id) return fail('Missing screenshot.');
  await prisma.screenshot.update({ where: { id }, data: { caption } });
  revalidatePath(`/admin/projects/${projectId}`);
  return { ok: true, message: 'Caption saved.' };
}

export async function moveScreenshotAction(id: string, projectId: string, direction: 'up' | 'down'): Promise<void> {
  await requireAdmin();
  const shots = await prisma.screenshot.findMany({ where: { projectId }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }], select: { id: true } });
  const idx = shots.findIndex((s) => s.id === id);
  const swapWith = direction === 'up' ? idx - 1 : idx + 1;
  if (idx < 0 || swapWith < 0 || swapWith >= shots.length) return;
  await prisma.$transaction([
    prisma.screenshot.update({ where: { id: shots[idx].id }, data: { sortOrder: swapWith } }),
    prisma.screenshot.update({ where: { id: shots[swapWith].id }, data: { sortOrder: idx } }),
  ]);
  revalidatePath(`/admin/projects/${projectId}`);
}

// ---------------------------------------------------------------------------
// certificates
// ---------------------------------------------------------------------------

export async function saveCertificateAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, 'id');
  const title = str(formData, 'title');
  const issuer = str(formData, 'issuer');
  const credentialUrl = str(formData, 'credentialUrl');
  const errors: Record<string, string> = {};
  if (title.length < 2) errors.title = 'Title is required.';
  if (issuer.length < 2) errors.issuer = 'Issuer is required.';
  if (credentialUrl && !isHttpUrl(credentialUrl)) errors.credentialUrl = 'Verification URL must start with http:// or https://';
  if (Object.keys(errors).length > 0) return fail('Please fix the highlighted fields.', errors);

  const data = {
    title,
    issuer,
    issuedAt: parseDateInput(str(formData, 'issuedAt')),
    credentialId: str(formData, 'credentialId') || null,
    credentialUrl: credentialUrl || null,
    description: str(formData, 'description') || null,
    published: formData.get('published') === 'on',
    sortOrder: Number.parseInt(str(formData, 'sortOrder') || '0', 10) || 0,
  };

  const file = fileOf(formData, 'image');
  let newMediaId: string | null = null;
  if (file) {
    const stored = await storeImage(file);
    if ('error' in stored) return fail(stored.error);
    newMediaId = stored.id;
  }

  if (id) {
    const existing = await prisma.certificate.findUnique({ where: { id }, select: { mediaId: true } });
    if (!existing) return fail('Certificate not found.');
    const removeImage = formData.get('removeImage') === 'on';
    await prisma.certificate.update({
      where: { id },
      data: { ...data, ...(newMediaId ? { mediaId: newMediaId } : removeImage ? { mediaId: null } : {}) },
    });
    if (existing.mediaId && (newMediaId || removeImage)) await prisma.media.delete({ where: { id: existing.mediaId } }).catch(() => undefined);
    revalidatePath('/admin/certificates', 'layout');
    return { ok: true, message: 'Certificate saved.' };
  }
  await prisma.certificate.create({ data: { ...data, mediaId: newMediaId } });
  revalidatePath('/admin/certificates', 'layout');
  return { ok: true, message: 'Certificate added. It is now listed on the Certificates page.' };
}

export async function deleteCertificateAction(id: string): Promise<void> {
  await requireAdmin();
  const existing = await prisma.certificate.findUnique({ where: { id }, select: { mediaId: true } });
  await prisma.certificate.delete({ where: { id } }).catch(() => undefined);
  if (existing?.mediaId) await prisma.media.delete({ where: { id: existing.mediaId } }).catch(() => undefined);
  revalidatePath('/admin/certificates', 'layout');
  redirect('/admin/certificates');
}

// ---------------------------------------------------------------------------
// experience
// ---------------------------------------------------------------------------

export async function saveExperienceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, 'id');
  const role = str(formData, 'role');
  const organization = str(formData, 'organization');
  const startDate = str(formData, 'startDate');
  const endDate = str(formData, 'endDate');
  const summary = str(formData, 'summary');
  const url = str(formData, 'url');
  const errors: Record<string, string> = {};
  if (role.length < 2) errors.role = 'Role is required.';
  if (organization.length < 2) errors.organization = 'Organization is required.';
  if (!/^\d{4}-\d{2}$/.test(startDate)) errors.startDate = 'Use YYYY-MM, e.g. 2026-08.';
  if (endDate && !/^\d{4}-\d{2}$/.test(endDate)) errors.endDate = 'Use YYYY-MM or leave empty for Present.';
  if (endDate && /^\d{4}-\d{2}$/.test(startDate) && endDate < startDate) errors.endDate = 'End date must be after the start date.';
  if (summary.length < 20) errors.summary = 'Summary must be at least 20 characters.';
  if (url && !isHttpUrl(url)) errors.url = 'URL must start with http:// or https://';
  if (Object.keys(errors).length > 0) return fail('Please fix the highlighted fields.', errors);

  const data = {
    kind: str(formData, 'kind') === 'employment' ? 'employment' : 'independent',
    role,
    organization,
    location: str(formData, 'location') || null,
    startDate,
    endDate: endDate || null,
    summary,
    highlights: parseLines(str(formData, 'highlights')),
    url: url || null,
    sortOrder: Number.parseInt(str(formData, 'sortOrder') || '0', 10) || 0,
    published: formData.get('published') === 'on',
  };
  if (id) await prisma.experienceItem.update({ where: { id }, data });
  else await prisma.experienceItem.create({ data });
  revalidatePath('/admin/experience', 'layout');
  return { ok: true, message: id ? 'Experience entry saved.' : 'Experience entry added.' };
}

export async function deleteExperienceAction(id: string): Promise<void> {
  await requireAdmin();
  await prisma.experienceItem.delete({ where: { id } }).catch(() => undefined);
  revalidatePath('/admin/experience', 'layout');
  redirect('/admin/experience');
}

// ---------------------------------------------------------------------------
// skills
// ---------------------------------------------------------------------------

export async function saveSkillCategoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, 'id');
  const name = str(formData, 'name');
  if (name.length < 2) return fail('Category name is required.', { name: 'Category name is required.' });
  const data = { name, description: str(formData, 'description') || null, sortOrder: Number.parseInt(str(formData, 'sortOrder') || '0', 10) || 0 };
  if (id) await prisma.skillCategory.update({ where: { id }, data });
  else await prisma.skillCategory.create({ data });
  revalidatePath('/admin/skills', 'layout');
  return { ok: true, message: id ? 'Category saved.' : 'Category added.' };
}

export async function deleteSkillCategoryAction(id: string): Promise<void> {
  await requireAdmin();
  await prisma.skillCategory.delete({ where: { id } }).catch(() => undefined);
  revalidatePath('/admin/skills', 'layout');
}

export async function saveSkillAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, 'id');
  const categoryId = str(formData, 'categoryId');
  const name = str(formData, 'name');
  const level = Math.min(5, Math.max(1, Number.parseInt(str(formData, 'level') || '4', 10) || 4));
  if (!categoryId) return fail('Choose a category.');
  if (name.length < 1) return fail('Skill name is required.', { name: 'Skill name is required.' });
  const data = { categoryId, name, level, evidence: str(formData, 'evidence') || null, sortOrder: Number.parseInt(str(formData, 'sortOrder') || '0', 10) || 0 };
  if (id) await prisma.skill.update({ where: { id }, data });
  else await prisma.skill.create({ data });
  revalidatePath('/admin/skills', 'layout');
  return { ok: true, message: id ? 'Skill saved.' : 'Skill added.' };
}

export async function deleteSkillAction(id: string): Promise<void> {
  await requireAdmin();
  await prisma.skill.delete({ where: { id } }).catch(() => undefined);
  revalidatePath('/admin/skills', 'layout');
}

// ---------------------------------------------------------------------------
// APK library
// ---------------------------------------------------------------------------

export async function updateApkReleaseAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, 'id');
  if (!id) return fail('Missing release.');
  const name = str(formData, 'name');
  if (name.length < 2) return fail('Release title is required.', { name: 'Release title is required.' });
  const projectId = str(formData, 'projectId');
  await prisma.apkRelease.update({
    where: { id },
    data: {
      name,
      body: str(formData, 'body') || null,
      prerelease: formData.get('prerelease') === 'on',
      hidden: formData.get('hidden') === 'on',
      featured: formData.get('featured') === 'on',
      sortOrder: Number.parseInt(str(formData, 'sortOrder') || '0', 10) || 0,
      projectId: projectId || null,
    },
  });
  revalidatePath('/admin/apks', 'layout');
  return { ok: true, message: 'Release updated.' };
}

export async function deleteApkReleaseAction(id: string): Promise<void> {
  await requireAdmin();
  await prisma.apkRelease.delete({ where: { id } }).catch(() => undefined);
  revalidatePath('/admin/apks', 'layout');
}

export async function updateApkAssetAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(formData, 'id');
  if (!id) return fail('Missing asset.');
  const appName = str(formData, 'appName');
  const downloadUrl = str(formData, 'downloadUrl');
  if (!appName) return fail('App name is required.', { appName: 'App name is required.' });
  if (!isHttpUrl(downloadUrl)) return fail('Download URL must start with http:// or https://', { downloadUrl: 'Enter a valid http(s) URL.' });
  const versionCodeRaw = str(formData, 'versionCode');
  const versionCode = /^\d+$/.test(versionCodeRaw) ? Number(versionCodeRaw) : null;
  await prisma.apkAsset.update({
    where: { id },
    data: {
      appName,
      packageName: str(formData, 'packageName') || null,
      versionName: str(formData, 'versionName') || null,
      versionCode,
      notes: str(formData, 'notes') || null,
      downloadUrl,
      hidden: formData.get('hidden') === 'on',
      pinned: formData.get('pinned') === 'on',
    },
  });
  revalidatePath('/admin/apks', 'layout');
  return { ok: true, message: 'APK entry updated.' };
}

export async function deleteApkAssetAction(id: string): Promise<void> {
  await requireAdmin();
  await prisma.apkAsset.delete({ where: { id } }).catch(() => undefined);
  revalidatePath('/admin/apks', 'layout');
}

export async function createManualApkAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const repo = str(formData, 'githubRepo');
  const tagName = str(formData, 'tagName');
  const releaseName = str(formData, 'releaseName') || tagName;
  const releaseNotes = str(formData, 'releaseNotes');
  const assetNameRaw = str(formData, 'assetName');
  const assetName = assetNameRaw.toLowerCase().endsWith('.apk') ? assetNameRaw : `${assetNameRaw}.apk`;
  const downloadUrl = str(formData, 'downloadUrl');
  const appName = str(formData, 'appName');
  const sizeRaw = str(formData, 'size');
  const size = /^\d+$/.test(sizeRaw) ? Number(sizeRaw) : NaN;
  const sha256Raw = str(formData, 'sha256').replace(/^sha256:/i, '').toLowerCase();
  const builtAt = parseDateInput(str(formData, 'builtAt'));
  const versionCodeRaw = str(formData, 'versionCode');
  const projectId = str(formData, 'projectId');
  const errors: Record<string, string> = {};
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) errors.githubRepo = 'Use owner/name format.';
  if (tagName.length < 1) errors.tagName = 'Tag is required.';
  if (assetNameRaw.length < 1) errors.assetName = 'File name is required.';
  if (!isHttpUrl(downloadUrl)) errors.downloadUrl = 'Download URL must start with http:// or https://';
  if (appName.length < 1) errors.appName = 'App name is required.';
  if (!Number.isFinite(size) || size <= 0) errors.size = 'Enter the real file size in bytes.';
  if (sha256Raw && !/^[a-f0-9]{64}$/.test(sha256Raw)) errors.sha256 = 'SHA-256 must be 64 hex characters.';
  if (Object.keys(errors).length > 0) return fail('Please fix the highlighted fields.', errors);

  let release = await prisma.apkRelease.findUnique({ where: { githubRepo_tagName: { githubRepo: repo, tagName } }, select: { id: true } });
  if (!release) {
    release = await prisma.apkRelease.create({
      data: {
        githubRepo: repo,
        tagName,
        name: releaseName,
        body: releaseNotes || null,
        source: 'manual',
        publishedAt: new Date(),
        projectId: projectId || null,
      },
      select: { id: true },
    });
  }
  await prisma.apkAsset.create({
    data: {
      releaseId: release.id,
      name: assetName,
      size,
      contentType: 'application/vnd.android.package-archive',
      downloadUrl,
      appName,
      packageName: str(formData, 'packageName') || null,
      versionName: str(formData, 'versionName') || null,
      versionCode: /^\d+$/.test(versionCodeRaw) ? Number(versionCodeRaw) : null,
      builtAt,
      sha256: sha256Raw || null,
      digest: sha256Raw ? `sha256:${sha256Raw}` : null,
      notes: str(formData, 'notes') || null,
    },
  });
  revalidatePath('/admin/apks', 'layout');
  return { ok: true, message: `APK “${appName}” added to the library under ${repo} · ${tagName}.` };
}

export async function publishApkAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const repo = str(formData, 'repo');
  const tag = str(formData, 'tag');
  const title = str(formData, 'title') || tag;
  const notes = str(formData, 'notes');
  const prerelease = formData.get('prerelease') === 'on';
  const file = fileOf(formData, 'apk');
  const errors: Record<string, string> = {};
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) errors.repo = 'Use owner/name format.';
  if (tag.length < 1) errors.tag = 'Tag is required, e.g. schoollink-v2.8.0.';
  if (!file) errors.apk = 'Choose an .apk file to upload.';
  else if (!file.name.toLowerCase().endsWith('.apk')) errors.apk = 'The file must end with .apk.';
  else if (file.size > MAX_APK_BYTES) errors.apk = `APK is ${(file.size / 1024 / 1024).toFixed(1)} MB — the limit is ${MAX_APK_BYTES / 1024 / 1024} MB.`;
  if (Object.keys(errors).length > 0) return fail('Please fix the highlighted fields.', errors);

  const buffer = Buffer.from(await file!.arrayBuffer());
  if (!isApkZip(buffer)) return fail('That file is not a valid APK (ZIP) archive.', { apk: 'Invalid APK file.' });

  const result = await publishApkRelease({
    repo,
    tag,
    title,
    notes,
    prerelease,
    assetName: safeFilename(file!.name),
    assetBytes: buffer,
  });
  if (!result.ok) return fail(result.error);

  const summary = await syncGithub();
  revalidatePath('/admin/apks', 'layout');
  const syncNote = summary.ok ? ' The library was re-synced from GitHub.' : ` The release is on GitHub, but the library re-sync failed: ${summary.error}`;
  return {
    ok: true,
    message: `Published ${file!.name} (${(file!.size / 1024 / 1024).toFixed(1)} MB) to ${repo} release ${tag} — ${result.htmlUrl}.${syncNote}`,
  };
}

// ---------------------------------------------------------------------------
// contact inbox
// ---------------------------------------------------------------------------

export async function updateMessageStatusAction(id: string, status: string): Promise<void> {
  await requireAdmin();
  if (!id || !['NEW', 'READ', 'REPLIED', 'ARCHIVED', 'SPAM'].includes(status)) return;
  await prisma.contactMessage.update({
    where: { id },
    data: { status, ...(status !== 'NEW' ? { readAt: new Date() } : {}) },
  });
  revalidatePath('/admin/messages');
  revalidatePath('/admin');
}

export async function deleteMessageAction(id: string): Promise<void> {
  await requireAdmin();
  await prisma.contactMessage.delete({ where: { id } }).catch(() => undefined);
  revalidatePath('/admin/messages');
  revalidatePath('/admin');
}

// ---------------------------------------------------------------------------
// settings & password
// ---------------------------------------------------------------------------

const SETTING_KEYS = Object.keys(SETTING_DEFAULTS) as SettingKey[];

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const contactEmail = str(formData, 'contact_email');
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contactEmail)) {
    return fail('Contact email is not valid.', { contact_email: 'Enter a valid email address.' });
  }
  const errors: Record<string, string> = {};
  for (const key of ['linkedin_url', 'twitter_url', 'telegram_url', 'youtube_url', 'cv_url'] as const) {
    const v = str(formData, key);
    if (v && !isHttpUrl(v)) errors[key] = 'Enter a full http(s) URL.';
  }
  if (Object.keys(errors).length > 0) return fail('Please fix the highlighted fields.', errors);
  for (const key of SETTING_KEYS) {
    if (formData.has(key)) await setSetting(key, str(formData, key));
  }
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Settings saved.' };
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {  await requireAdmin();
  const admin = await getAdmin();
  if (!admin) return fail('Session expired — sign in again.');
  const current = typeof formData.get('current') === 'string' ? String(formData.get('current')) : '';
  const next = typeof formData.get('next') === 'string' ? String(formData.get('next')) : '';
  const confirm = typeof formData.get('confirm') === 'string' ? String(formData.get('confirm')) : '';
  if (next.length < 10) return fail('New password must be at least 10 characters.', { next: 'At least 10 characters.' });
  if (next !== confirm) return fail('New password and confirmation do not match.', { confirm: 'Passwords do not match.' });
  const user = await prisma.adminUser.findUnique({ where: { id: admin.id } });
  if (!user || !(await verifyPassword(current, user.passwordHash))) return fail('Current password is incorrect.', { current: 'Incorrect password.' });
  const passwordHash = await hashPassword(next);
  await prisma.adminUser.update({ where: { id: user.id }, data: { passwordHash } });
  const store = await cookies();
  const token = store.get('pf_session')?.value;
  await prisma.session.deleteMany({ where: { userId: user.id, ...(token ? { tokenHash: { not: hashToken(token) } } : {}) } });
  return { ok: true, message: 'Password changed. Other sessions were signed out.' };
}
