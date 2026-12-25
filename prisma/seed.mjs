#!/usr/bin/env node
// Idempotent seed for the portfolio database.
// - Admin user + site settings (created only when missing; existing password/settings are never overwritten)
// - Public GitHub snapshot (prisma/seed-data/*.json) for repos, releases and APK assets
// - Curated case studies, experience entries, skills and certificates (curated content refreshed on each run)
// Usage: npm run db:seed  (reads DATABASE_URL from the environment or .env.local)
import { PrismaClient } from '@prisma/client';
import { createHash, randomBytes, scrypt as scryptCb } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCb);
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const dataDir = path.join(here, 'seed-data');

function loadEnv() {
  if (process.env.DATABASE_URL) return;
  for (const name of ['.env.local', '.env']) {
    const file = path.join(root, name);
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (!m) continue;
      let value = m[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      if (!(m[1] in process.env)) process.env[m[1]] = value;
    }
    if (process.env.DATABASE_URL) return;
  }
}
loadEnv();
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Copy .env.example to .env.local or export DATABASE_URL.');
  process.exit(1);
}

const prisma = new PrismaClient();

async function hashPassword(password) {
  const N = 16384, r = 8, p = 1;
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64, { N, r, p });
  return `scrypt$${N}$${r}$${p}$${salt.toString('hex')}$${key.toString('hex')}`;
}

const CP1252 = {
  '\u20ac': 0x80, '\u201a': 0x82, '\u0192': 0x83, '\u201e': 0x84, '\u2026': 0x85, '\u2020': 0x86, '\u2021': 0x87, '\u02c6': 0x88, '\u2030': 0x89,
  '\u0160': 0x8a, '\u2039': 0x8b, '\u0152': 0x8c, '\u017d': 0x8e, '\u2018': 0x91, '\u2019': 0x92, '\u201c': 0x93, '\u201d': 0x94, '\u2022': 0x95,
  '\u2013': 0x96, '\u2014': 0x97, '\u02dc': 0x98, '\u2122': 0x99, '\u0161': 0x9a, '\u203a': 0x9b, '\u0153': 0x9c, '\u017e': 0x9e, '\u0178': 0x9f,
};

// Some snapshot strings were scraped from UTF-8 bytes decoded as Windows-1252 ("â€”" instead of "—").
// Reverse that only when the whole string round-trips cleanly as UTF-8.
function fixMojibake(input) {
  if (typeof input !== 'string' || input.length === 0) return input;
  if (!/[\u00c2-\u00f4][\u0080-\u00ff\u2013\u2014\u2018-\u201d\u2022\u2026\u20ac\u2122]/.test(input)) return input;
  const bytes = [];
  for (const ch of input) {
    const cp = ch.codePointAt(0);
    if (cp <= 0xff) bytes.push(cp);
    else if (ch in CP1252) bytes.push(CP1252[ch]);
    else return input;
  }
  const buf = Buffer.from(bytes);
  const decoded = buf.toString('utf8');
  if (decoded.includes('\ufffd')) return input;
  if (!Buffer.from(decoded, 'utf8').equals(buf)) return input;
  return decoded;
}

function stripMarkdown(md, max = 320) {
  const text = String(md)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function readJson(name) {
  return JSON.parse(readFileSync(path.join(dataDir, name), 'utf8'));
}

function parseDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

// Manifest build timestamps ("2026-10-26T00:21") are wall-clock build times; keep the calendar date stable by treating them as UTC.
function parseBuilt(value) {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return parseDate(`${value}T00:00:00Z`);
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return parseDate(`${value}:00Z`);
  return parseDate(value);
}

function parseVersion(name) {
  const m = /v?(\d+\.\d+(?:\.\d+)?)/i.exec(name);
  return m ? m[1] : null;
}

function titleFromFile(name) {
  return name
    .replace(/\.apk$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------------------------------------------------------------------------
// Curated content
// ---------------------------------------------------------------------------

const AUREVIA_LIVE_URL = process.env.AUREVIA_LIVE_URL || 'https://porcelain-demands-oem-wholesale.trycloudflare.com';
const GH = 'https://github.com/miskrdires1-ctrl';

const PROJECTS = [
  {
    slug: 'aurevia',
    title: 'AUREVIA — Hotel & Restaurant ERP',
    tagline: 'QR ordering, kitchen display, POS, guest payments and a Kotlin staff app in one multi-tenant platform.',
    summary:
      'A multi-tenant hospitality platform connecting guests, waiters, kitchen, cashiers and owners. Guests order from a table QR code, the cashier sends a bill with the business’s mobile-money accounts and the waiter photographs the payment proof — all measured on an owner KPI dashboard.',
    description: [
      'AUREVIA connects the guest’s phone, the waiter’s floor, the kitchen, the cash desk, the front desk and the back office into one coherent system. It is delivered as four surfaces that share one design language: AUREVIA MANAGE (Next.js 15 operator console), AUREVIA API (NestJS 11 + Prisma + PostgreSQL), AUREVIA MOBILE (Kotlin + Jetpack Compose staff app) and AUREVIA GUEST (a tokenised web ordering page opened from a table QR code).',
      'The guest-payment flow is the centrepiece. The guest scans the table QR code, orders and follows the status with a live ETA. The cashier sends the bill with the business’s configured Telebirr, CBE Birr, BOA or bank-transfer account numbers; the guest pays from their own app; the cashier marks the money as received and the waiter photographs the transaction as proof. Owners see every branch on the KPI dashboard while managers are scoped to their own branch.',
      'The API is the single source of truth for permissions and money. Financial actions from the Android app are never queued offline, payments are verified server-side with idempotency keys, and owner, manager, finance and platform-admin accounts are routed to the web console with their mobile session revoked. The repository ships a debug-signed staff APK on its v1.1.0 GitHub release with 67 JVM unit tests behind it.',
    ].join('\n\n'),
    role: 'Full-stack & Android developer',
    category: 'Full Stack',
    status: 'LIVE',
    year: 2026,
    featured: true,
    published: true,
    sortOrder: 3,
    repoUrl: `${GH}/aurevia`,
    liveUrl: AUREVIA_LIVE_URL,
    liveLabel: 'Open AUREVIA web console',
    liveNote: 'Temporary Cloudflare Quick Tunnel preview of the live stack (PostgreSQL + NestJS API + Next.js console). The URL changes when the tunnel restarts.',
    githubRepo: 'miskrdires1-ctrl/aurevia',
    techStack: ['Next.js 15', 'TypeScript', 'NestJS 11', 'Prisma', 'PostgreSQL', 'Kotlin', 'Jetpack Compose', 'Room', 'WorkManager'],
    features: [
      'QR table ordering for guests with per-item prep times, variants, modifiers and live ETA tracking',
      'Kitchen display, waiter floor app and cashier POS with shifts, splits, discounts and receipts',
      'Guest payment requests with Telebirr, CBE Birr, BOA and bank-transfer account numbers',
      'Cashier verification with idempotent payments and waiter-uploaded transaction proof photos',
      'Owner and manager KPI dashboard: timings, kitchen load, guest payments, proof coverage and collections',
      'Role-gated Android staff app: offline Room cache and queued non-financial waiter transitions only',
      'Multi-tenant API with PostgreSQL row-level security and refresh-token rotation',
      '67 JVM unit tests covering fixtures, MockWebServer and read-only live API checks',
    ],
    architecture: [
      'AUREVIA API — NestJS 11 + Prisma + PostgreSQL; multi-tenant with row-level security and the source of truth for permissions and money',
      'AUREVIA MANAGE — Next.js 15 App Router console for owners, managers, finance and platform admins',
      'AUREVIA MOBILE — Kotlin + Jetpack Compose + Room staff app for waiters, kitchen, cashiers and reception',
      'AUREVIA GUEST — tokenised web ordering page opened from a table QR code',
      'GitHub release v1.1.0 ships the debug-signed staff APK with a published SHA-256 checksum',
    ],
  },
  {
    slug: 'school-apks',
    title: 'School APKs — StudentCore, Warka, YMS, SOA & SchoolLink',
    tagline: '47 installable Android builds for schools, each with package name, version, size and SHA-256 checksum.',
    summary:
      'A release library of QR attendance and school-management Android apps built for schools in the Student Bridge family: StudentCore / Warka Academy, YMS Academy campuses, six SOA branches, Sena Yerosen Academy and SchoolLink.',
    description: [
      'school-apks is the distribution repository for the Android apps built for schools in the Student Bridge family. Every APK is attached to a GitHub Release so downloads are direct, and each entry documents its application label, package name, version, build date, size and SHA-256 checksum.',
      'The library spans the full lineage of the QR attendance app: StudentCore / Warka Academy builds from v1.0 to v2.2.5, YMS Academy builds v2.2.1 to v2.8 across the Kidane, Asrat and Tibebu campuses, per-branch v2.8 builds for the SOA campuses and Sena Yerosen Academy, and SchoolLink releases from v1.1.0 to v2.7.0.',
      'A machine-readable apks.json manifest lists every build. The portfolio imports these releases straight from GitHub, enriches each asset with its manifest metadata, and the Android Apps page lets visitors search by app, package and version before downloading.',
    ].join('\n\n'),
    role: 'Android build & release engineer',
    category: 'Android App',
    status: 'SHIPPED',
    year: 2026,
    featured: true,
    published: true,
    sortOrder: 5,
    repoUrl: `${GH}/school-apks`,
    liveUrl: null,
    liveLabel: null,
    liveNote: null,
    githubRepo: 'miskrdires1-ctrl/school-apks',
    techStack: ['Android', 'Kotlin', 'APK signing', 'GitHub Releases', 'SHA-256 checksums', 'QR attendance'],
    features: [
      '47 APK builds in the live library with sizes, build dates and SHA-256 checksums',
      'Per-school package variants (com.example.qrattendancemanager, com.yms.academy.*, com.soa.branch1–6, com.schoollink.commbook) so schools install side by side',
      'YMS Academy campus-specific builds for Kidane, Asrat and Tibebu',
      'Six SOA branch builds (Balcha, Molla Maru, Geja, Awash, Bisrat, Police) and Sena Yerosen Academy v2.8',
      'SchoolLink releases from v1.1.0 to v2.7.0 with one APK per version',
      'Machine-readable apks.json manifest kept in the repository',
    ],
    architecture: [
      'GitHub Releases store each APK as a downloadable asset',
      'apks.json records label, package, versionName, versionCode, build date and SHA-256 for every build',
      'The portfolio GitHub sync enriches each release asset from that manifest',
      'The public Android Apps page filters by app, release and version',
    ],
  },
  {
    slug: 'student-bridge',
    title: 'Student Bridge — Student ID Card Production Platform',
    tagline: 'Enrollment, webcam photo capture, ID card designer, bulk imposition and production printing for 20,000+ student records.',
    summary:
      'A high-capacity student data transfer and ID card production system with separated sender and receiver roles, direct webcam capture, CSV import, a card designer, bulk imposition and a print engine — built for institutions handling 20,000+ student records.',
    description: [
      'Student Bridge is an enterprise-grade platform for high-capacity student data transfer, photo management, ID card design, bulk imposition and production printing, built for institutions handling 20,000+ student records.',
      'The workflow is split between sender and receiver roles. On the sender side, operators register students with direct, low-latency webcam photo capture — no intermediate editing dialogs — build multi-student batches and push them through a transfer pipeline, with searchable receipts, a CSV audit trail and live enrollment metrics. On the receiver side, a paginated student credential directory, Excel/CSV bulk import with automated column matching, a Canva-style ID card designer, bulk imposition and the production print engine turn that data into printed cards.',
      'The interface follows a strict 90/10 monochrome print-shop design system: pure white surfaces, sharp black typography and precision borders so operators can focus on the records and the cards.',
    ].join('\n\n'),
    role: 'Full-stack developer',
    category: 'Full Stack',
    status: 'LIVE',
    year: 2026,
    featured: true,
    published: true,
    sortOrder: 1,
    repoUrl: `${GH}/student-bridge`,
    liveUrl: 'https://student-bridge-chi.vercel.app',
    liveLabel: 'Open Student Bridge',
    liveNote: 'Live Vercel deployment — opens the sign-in page.',
    githubRepo: 'miskrdires1-ctrl/student-bridge',
    techStack: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'Cloudflare Pages', 'Cloudflare Workers', 'Webcam capture', 'CSV / Excel import'],
    features: [
      'Dual-role architecture with separated sender (/sender) and receiver (/students, /bulker, /print-engine, /designer) surfaces',
      'Direct webcam photo capture attached to the student record with no editing dialogs',
      'Multi-student enrollment batches with a transfer pipeline and searchable receipts',
      'Student credential directory with server-side pagination (25 / 50 / 100 per page) and live search',
      'Excel/CSV bulk import with automated column matching and duplicate handling',
      'Canva-style ID card designer, bulk imposition and a production print engine',
      'Real-time enrollment and photo-capture metrics dashboard plus a CSV audit trail',
    ],
    architecture: [
      'Sender system — operator registration, webcam capture, batch transfer, receipts and metrics',
      'Receiver system — credential directory, bulk import, card designer, imposition and print engine',
      'Next.js application deployed on Cloudflare Pages with Prisma for data access',
    ],
  },
  {
    slug: 'nexora',
    title: 'Nexora — Multi-tenant Workforce SaaS',
    tagline: 'Enterprise operations & workforce management monorepo: Next.js 15 web, NestJS API, shared packages and Docker.',
    summary:
      'A multi-tenant enterprise operations and workforce management SaaS built as a monorepo: Next.js 15 App Router frontend, NestJS REST API with Swagger, shared TypeScript/Zod/config packages, PostgreSQL with a MySQL compatibility adapter and Docker Compose.',
    description: [
      'Nexora is a multi-tenant enterprise SaaS platform for operations and workforce management, built with Next.js 15 (App Router), NestJS, TypeScript, Prisma ORM, PostgreSQL as the primary database and MySQL as a compatibility adapter.',
      'The repository is organised as a monorepo: apps/web holds the Next.js frontend, apps/api the NestJS REST API under /api/v1 with Swagger documentation at /api/docs, packages/ holds shared enums, interfaces, Zod validation schemas and configuration constants, and infrastructure/docker contains Dockerfiles for both apps alongside a docker-compose stack with PostgreSQL, MySQL, API and web.',
      'A GitHub Actions CI/CD workflow runs alongside the code, and the web app is deployed live on Vercel.',
    ].join('\n\n'),
    role: 'Full-stack developer',
    category: 'Full Stack',
    status: 'LIVE',
    year: 2026,
    featured: true,
    published: true,
    sortOrder: 6,
    repoUrl: `${GH}/nexora`,
    liveUrl: 'https://nexora-web-three-taupe.vercel.app',
    liveLabel: 'Open Nexora web app',
    liveNote: 'Live Vercel deployment of the Nexora web app.',
    githubRepo: 'miskrdires1-ctrl/nexora',
    techStack: ['Next.js 15', 'TypeScript', 'NestJS', 'Prisma', 'PostgreSQL', 'MySQL', 'Zod', 'Docker', 'Docker Compose'],
    features: [
      'Multi-tenant SaaS architecture with PostgreSQL primary and MySQL compatibility adapter',
      'NestJS REST API under /api/v1 with Swagger docs at /api/docs',
      'Shared workspace packages for TypeScript types, Zod validation schemas and config constants',
      'Docker Compose stack with PostgreSQL, MySQL, API and web services',
      'GitHub Actions CI/CD pipeline',
    ],
    architecture: [
      'apps/web — Next.js 15 App Router frontend',
      'apps/api — NestJS REST API (/api/v1) with Swagger (/api/docs) and Prisma migrations',
      'packages/types · shared · config — shared enums, interfaces, Zod schemas and constants',
      'infrastructure/docker + docker-compose.yml — containerised PostgreSQL, MySQL, API and web',
    ],
  },
  {
    slug: 'docintel',
    title: 'DocIntel — AI Document Intelligence Platform',
    tagline: 'Upload invoices, contracts and scans — OCR, structured extraction, summaries, search and Q&A.',
    summary:
      'A Next.js + Prisma platform that reads PDFs, scans, invoices and contracts: text-layer extraction with OCR fallback, LLM field extraction validated by Zod, confidence-scored review, summaries, search and plain-language Q&A.',
    description: [
      'DocIntel lets you upload PDFs, scans, invoices and contracts, extracts text (with OCR for scans), summarises each document, pulls out key fields, makes everything searchable and answers questions about a document in plain language.',
      'Embedded PDF text is read with unpdf, while scanned pages are rasterised and OCR’d with Tesseract.js with live stage progress in the UI. An OpenAI-compatible LLM returns JSON that is validated with Zod — invoice and contract fields, line items and per-field confidence scores — with a deterministic regex fallback when no model is configured. Every field carries its confidence and source so low-confidence values can be reviewed.',
      'Files are uploaded directly to Cloudflare R2 via presigned PUT when R2 is configured, or through a multipart route to local disk otherwise, and any document can be reprocessed with one click.',
    ].join('\n\n'),
    role: 'Full-stack developer',
    category: 'Full Stack',
    status: 'LIVE',
    year: 2026,
    featured: false,
    published: true,
    sortOrder: 4,
    repoUrl: `${GH}/docintel`,
    liveUrl: 'https://docintel-pi.vercel.app',
    liveLabel: 'Open DocIntel',
    liveNote: 'Live Vercel deployment.',
    githubRepo: 'miskrdires1-ctrl/docintel',
    techStack: ['Next.js', 'TypeScript', 'Prisma', 'Tesseract.js', 'unpdf', 'OpenAI-compatible LLM', 'Zod', 'Cloudflare R2'],
    features: [
      'PDF, PNG, JPG, WEBP and TIFF uploads up to 50 MB with drag & drop, per-file progress and a Reprocess action',
      'Embedded PDF text via unpdf; scanned pages rasterised and OCR’d with Tesseract.js and live stage progress',
      'LLM extraction of invoice and contract fields and line items, validated with Zod, with a deterministic regex fallback',
      'Per-field confidence scores and source tracking for a review workflow',
      'Document summaries, searchable text and plain-language Q&A',
      'Direct-to-R2 presigned uploads when configured, with a local-disk fallback',
    ],
    architecture: [
      'Next.js App Router UI + API routes with Prisma for documents, extracted fields and line items',
      'Processing pipeline: PDF text layer → OCR for scans → LLM analysis → Zod validation → stored results',
      'Storage adapter: Cloudflare R2 presigned PUT or local disk',
    ],
  },
  {
    slug: 'my-projects',
    title: 'Student Bridge — earlier deployment snapshot',
    tagline: 'The first Student Bridge deployment, kept online as a live reference build.',
    summary:
      'An earlier snapshot of the Student Bridge student data transfer and ID card production platform — enrollment, webcam photo capture, ID card designer, bulk imposition and print production — kept online as a working deployment.',
    description: [
      'my-projects is the earlier deployment snapshot of Student Bridge, the student data transfer and ID card production system. It contains the same core workflows as the main repository: student data transfer, photo management, an ID card designer, bulk imposition and a print production pipeline.',
      'It is kept online as a working reference deployment while the main student-bridge repository remains the current source of truth.',
    ].join('\n\n'),
    role: 'Full-stack developer',
    category: 'Full Stack',
    status: 'LIVE',
    year: 2026,
    featured: false,
    published: true,
    sortOrder: 7,
    repoUrl: `${GH}/my-projects`,
    liveUrl: 'https://my-projects-two-kappa.vercel.app',
    liveLabel: 'Open snapshot deployment',
    liveNote: 'Earlier deployment — opens the sign-in page.',
    githubRepo: 'miskrdires1-ctrl/my-projects',
    techStack: ['Next.js', 'TypeScript', 'Prisma', 'Cloudflare Pages'],
    features: [
      'Earlier working deployment of the Student Bridge platform',
      'Student data transfer, photo management and ID card design',
      'Bulk imposition and print production workflow',
    ],
    architecture: [
      'Next.js app deployed on Vercel',
      'Prisma data layer shared with the main Student Bridge design',
    ],
  },
  {
    slug: 'silicon-labs-checklist',
    title: 'Silicon Labs — School Configuration & Governance Dashboard',
    tagline: 'Field-ready configuration checklist, approval record and go-live tracking for school system deployments.',
    summary:
      'A web app that digitises the official Silicon Labs school system configuration checklist and approval record, used after school assessment and before data migration, user training, pilot testing and official go-live.',
    description: [
      'Silicon Labs is a field-ready deployment management web application for implementation staff, project managers and school administrators. It digitises the official “Silicon Labs School System Configuration — Configuration Checklist & Approval Record” used after school assessment and prior to data migration, user training, pilot testing and official go-live.',
      'Each checklist item can be marked PASS, Configured or APPROVED with progress fills and status chips. The interface follows a strict 60-30-10 design system (white canvas, black structure, lemon-green action accent) with a one-click switch between light and obsidian dark themes, and stores its records in Supabase.',
    ].join('\n\n'),
    role: 'Front-end developer',
    category: 'Web App',
    status: 'SHIPPED',
    year: 2026,
    featured: false,
    published: true,
    sortOrder: 8,
    repoUrl: `${GH}/checklist-`,
    liveUrl: null,
    liveLabel: null,
    liveNote: null,
    githubRepo: 'miskrdires1-ctrl/checklist-',
    techStack: ['HTML', 'JavaScript', 'CSS', 'Supabase'],
    features: [
      'Digitises the official school system configuration checklist and approval record',
      'PASS / Configured / APPROVED status controls with progress tracking',
      'White and obsidian 60-30-10 themes with a one-click toggle',
      'Supabase cloud database persistence',
    ],
    architecture: [
      'Single-page HTML/JavaScript dashboard',
      'Supabase as the cloud data store',
    ],
  },
  {
    slug: 'schoollink-admin',
    title: 'SchoolLink Admin Console',
    tagline: 'Administrator console for SchoolLink — approvals, people and attendance.',
    summary:
      'The compiled SchoolLink administrator single-page app covering approvals, people and attendance, published with GitHub Pages.',
    description: [
      'SchoolLink Admin is the administrator console for the SchoolLink school communication app, covering approvals, people and attendance.',
      'The repository publishes the compiled single-page application (an index.html shell with a bundled JavaScript and CSS asset set under assets/) hosted on GitHub Pages, using a dark navy theme with SchoolLink’s Inter and Outfit typography.',
      'There is no README in the repository yet, so this case study describes only what the repository actually contains.',
    ].join('\n\n'),
    role: 'Front-end developer',
    category: 'Web App',
    status: 'LIVE',
    year: 2026,
    featured: false,
    published: true,
    sortOrder: 2,
    repoUrl: `${GH}/schoollink-admin`,
    liveUrl: 'https://miskrdires1-ctrl.github.io/schoollink-admin/',
    liveLabel: 'Open SchoolLink Admin',
    liveNote: 'Live static build served from GitHub Pages.',
    githubRepo: 'miskrdires1-ctrl/schoollink-admin',
    techStack: ['HTML', 'JavaScript', 'CSS', 'GitHub Pages'],
    features: [
      'Administrator console for approvals, people and attendance',
      'Single-page build with bundled JavaScript and CSS assets',
      'Hosted live on GitHub Pages',
    ],
    architecture: [
      'Vite-style compiled SPA: index.html shell + hashed JS/CSS bundle in assets/',
      'Static hosting on GitHub Pages with .nojekyll',
    ],
  },
  {
    slug: 'aurevia-prototypes',
    title: 'AUREVIA — Early Mobile Prototypes',
    tagline: 'HotelOrder and RobustaCoffee — the first Android menu & ordering prototypes that led to AUREVIA MOBILE.',
    summary:
      'Two debug-signed Android prototypes, HotelOrder v1.0 and RobustaCoffee v1.0, built before the AUREVIA rebrand. Their source tree was folded into AUREVIA and both APKs are kept as release assets.',
    description: [
      'These are the first two Android prototypes built before the project was branded AUREVIA. Both were debug-signed standalone menu and ordering apps (package com.hotelorder.app, version 0.1.0) for Android 7.0+ (minSdk 24, target SDK 36).',
      'HotelOrder v1.0 was the first hotel/restaurant menu and order prototype, built on 2026-12-15. RobustaCoffee v1.0 followed on 2026-12-16 as a rebranded variant styled after a coffee-house menu experience.',
      'Both were superseded by AUREVIA MOBILE v1.1.0, which is wired to the live NestJS API. The prototype source tree was folded into the AUREVIA codebase; only the binaries are kept in this repository.',
    ].join('\n\n'),
    role: 'Android developer',
    category: 'Android App',
    status: 'PROTOTYPE',
    year: 2026,
    featured: false,
    published: true,
    sortOrder: 9,
    repoUrl: `${GH}/aurevia-prototypes`,
    liveUrl: null,
    liveLabel: null,
    liveNote: null,
    githubRepo: 'miskrdires1-ctrl/aurevia-prototypes',
    techStack: ['Android', 'Kotlin', 'Gradle', 'Debug APK'],
    features: [
      'HotelOrder v1.0 — first hotel/restaurant menu and order prototype (2026-12-15)',
      'RobustaCoffee v1.0 — rebranded coffee-house menu variant (2026-12-16)',
      'Debug-signed APKs for Android 7.0+ (minSdk 24, target SDK 36)',
      'Release prototypes-v1.0 with both APK assets attached',
    ],
    architecture: [
      'Two standalone Android apps (package com.hotelorder.app, version 0.1.0)',
      'Source tree folded into the AUREVIA codebase; binaries kept as GitHub release assets',
    ],
  },
];

const EXPERIENCE = [
  {
    role: 'Full-stack & Android developer — AUREVIA',
    organization: 'Independent product (AUREVIA)',
    location: 'Ethiopia',
    startDate: '2026-12',
    endDate: null,
    summary:
      'Designing and building AUREVIA, a multi-tenant hotel and restaurant platform: NestJS + Prisma + PostgreSQL API with row-level security, a Next.js 15 operator console, a tokenised guest QR ordering page and a Kotlin/Jetpack Compose staff app.',
    highlights: [
      'Built the end-to-end guest payment flow: QR ordering, cashier bill with Telebirr / CBE Birr / BOA / bank-transfer accounts, server-verified payments and waiter-uploaded transaction proof photos',
      'Shipped AUREVIA MOBILE v1.1.0 debug APK on GitHub Releases with role gating, offline Room cache and live-only financial actions',
      'Implemented owner and manager KPI dashboards measuring timings, kitchen load, proof coverage and collections by branch',
      'Wrote 67 JVM unit tests covering API fixtures, MockWebServer and live read-only checks',
    ],
    url: `${GH}/aurevia`,
    sortOrder: 1,
    published: true,
  },
  {
    role: 'Android & web developer — School systems (StudentCore, Warka, YMS, SOA, SchoolLink)',
    organization: 'Student Bridge / school deployments',
    location: 'Ethiopia',
    startDate: '2026-09',
    endDate: null,
    summary:
      'Building and releasing QR attendance and school communication Android apps for Ethiopian schools, plus the admin consoles and deployment governance tools that support them.',
    highlights: [
      'Published 47 APK builds across StudentCore / Warka Academy, YMS Academy campuses, six SOA branches, Sena Yerosen Academy and SchoolLink, with package names, versions and SHA-256 checksums',
      'Built the SchoolLink administrator console for approvals, people and attendance, live on GitHub Pages',
      'Built the Silicon Labs configuration checklist and approval dashboard for school system go-live tracking',
      'Maintained a machine-readable apks.json manifest that feeds the public APK library',
    ],
    url: `${GH}/school-apks`,
    sortOrder: 2,
    published: true,
  },
  {
    role: 'Full-stack developer — Student Bridge ID card production platform',
    organization: 'Independent project (Student Bridge)',
    location: 'Ethiopia',
    startDate: '2026-11',
    endDate: '2026-12',
    summary:
      'Built a high-capacity student data transfer and ID card production platform for 20,000+ student records: webcam capture, batches, CSV import, a card designer, bulk imposition and a print engine.',
    highlights: [
      'Separated sender and receiver workflows with webcam photo capture, batch transfer and CSV audit trail',
      'Implemented server-side paginated credential directory and Excel/CSV bulk import with column matching',
      'Deployed the platform live on Vercel with a Cloudflare Pages/Workers architecture',
    ],
    url: `${GH}/student-bridge`,
    sortOrder: 3,
    published: true,
  },
  {
    role: 'Full-stack developer — Nexora workforce SaaS',
    organization: 'Independent project (Nexora)',
    location: 'Ethiopia',
    startDate: '2026-12',
    endDate: '2026-12',
    summary:
      'Built a multi-tenant enterprise operations and workforce management SaaS as a monorepo: Next.js 15 web app, NestJS API with Swagger, shared Zod/type packages and Docker Compose infrastructure.',
    highlights: [
      'Designed the monorepo layout (apps/web, apps/api, packages/types, shared, config)',
      'Built the NestJS REST API with Prisma, PostgreSQL primary and MySQL compatibility adapter',
      'Deployed the web app on Vercel and containerised the full stack with Docker Compose',
    ],
    url: `${GH}/nexora`,
    sortOrder: 4,
    published: true,
  },
  {
    role: 'Full-stack developer — DocIntel document intelligence',
    organization: 'Independent project (DocIntel)',
    location: 'Ethiopia',
    startDate: '2026-12',
    endDate: '2026-12',
    summary:
      'Built an AI document intelligence platform that OCRs invoices, contracts and scans, extracts structured fields with Zod-validated LLM output, summarises, searches and answers questions about documents.',
    highlights: [
      'Implemented the text-layer → OCR (Tesseract.js) → LLM extraction → Zod validation pipeline with live progress',
      'Added per-field confidence scoring and a deterministic regex fallback when no model is configured',
      'Wired direct-to-R2 presigned uploads with a local-disk fallback and deployed live on Vercel',
    ],
    url: `${GH}/docintel`,
    sortOrder: 5,
    published: true,
  },
];

const SKILLS = [
  {
    name: 'Frontend',
    description: 'Production web interfaces built with the modern React stack.',
    skills: [
      { name: 'TypeScript', level: 5, evidence: 'AUREVIA console, Nexora, DocIntel, Student Bridge, this portfolio' },
      { name: 'React 19 & Next.js App Router', level: 5, evidence: 'AUREVIA MANAGE, DocIntel, Student Bridge, Nexora' },
      { name: 'Tailwind CSS', level: 4, evidence: 'AUREVIA console, DocIntel, Student Bridge' },
      { name: 'Framer Motion', level: 3, evidence: 'This portfolio’s reveal animations' },
      { name: 'HTML & CSS', level: 4, evidence: 'Silicon Labs checklist, SchoolLink Admin' },
    ],
  },
  {
    name: 'Backend & APIs',
    description: 'Server-side systems where permissions and money are decided.',
    skills: [
      { name: 'Node.js', level: 5, evidence: 'AUREVIA API, Nexora API, DocIntel routes' },
      { name: 'NestJS 11', level: 4, evidence: 'AUREVIA API, Nexora API (/api/v1 + Swagger)' },
      { name: 'Prisma ORM', level: 5, evidence: 'AUREVIA, Nexora, DocIntel, Student Bridge, this portfolio' },
      { name: 'PostgreSQL', level: 4, evidence: 'AUREVIA (multi-tenant + row-level security), Nexora, DocIntel' },
      { name: 'MySQL', level: 3, evidence: 'Nexora compatibility adapter' },
      { name: 'Zod validation', level: 4, evidence: 'Nexora shared schemas, DocIntel extraction, portfolio contact API' },
      { name: 'REST API design', level: 4, evidence: 'AUREVIA API, Nexora /api/v1' },
    ],
  },
  {
    name: 'Mobile (Android)',
    description: 'Kotlin apps shipped as signed, checksummed APK releases.',
    skills: [
      { name: 'Kotlin', level: 4, evidence: 'AUREVIA MOBILE staff app, HotelOrder & RobustaCoffee prototypes' },
      { name: 'Jetpack Compose', level: 4, evidence: 'AUREVIA MOBILE v1.1.0' },
      { name: 'Room & offline-first caching', level: 3, evidence: 'AUREVIA MOBILE: cached reads, queued non-financial transitions' },
      { name: 'WorkManager', level: 3, evidence: 'AUREVIA MOBILE sync queue' },
      { name: 'APK signing & release management', level: 4, evidence: '47 school APK builds + AUREVIA releases with SHA-256 checksums' },
    ],
  },
  {
    name: 'Cloud, Data & DevOps',
    description: 'Deployment, storage and data infrastructure used across the projects.',
    skills: [
      { name: 'Vercel', level: 4, evidence: 'Nexora, DocIntel, Student Bridge — live deployments' },
      { name: 'Cloudflare Pages & Workers', level: 4, evidence: 'Student Bridge deployment architecture' },
      { name: 'Cloudflare R2', level: 3, evidence: 'DocIntel presigned uploads' },
      { name: 'Docker & Docker Compose', level: 3, evidence: 'Nexora PostgreSQL + MySQL + API + web stack' },
      { name: 'GitHub Actions & Releases', level: 4, evidence: 'Nexora CI/CD, APK release library, AUREVIA v1.1.0 APK' },
      { name: 'Supabase', level: 3, evidence: 'Silicon Labs configuration & governance dashboard' },
      { name: 'Cloudflare Quick Tunnels', level: 3, evidence: 'AUREVIA live demo stack exposure' },
    ],
  },
  {
    name: 'AI & Document Processing',
    description: 'Extracting reliable structured data from messy documents.',
    skills: [
      { name: 'Tesseract.js OCR', level: 3, evidence: 'DocIntel scanned-document pipeline' },
      { name: 'LLM structured extraction', level: 3, evidence: 'DocIntel Zod-validated field extraction' },
      { name: 'OpenAI-compatible APIs', level: 3, evidence: 'DocIntel analysis stage' },
      { name: 'PDF text extraction (unpdf)', level: 3, evidence: 'DocIntel document ingestion' },
    ],
  },
];

const SETTINGS = {
  site_title: 'Miskr Dires — Full-Stack Software Developer',
  site_tagline: 'Crafting robust, high-performance digital solutions with modern technologies. Turning complex business problems into scalable, production-ready software.',
  display_name: 'Miskr Dires',
  role_title: 'Full-Stack Software Developer',
  contact_email: 'miskrdires11@gmail.com',
  phone: '+251 97 221 5560',
  github_username: 'miskrdires1-ctrl',
  location: 'Addis Ababa, Ethiopia',
  availability: 'Available for new opportunities',
  linkedin_url: 'https://linkedin.com/in/miskr-dires-17290031a',
  twitter_url: '',
  telegram_url: '',
  youtube_url: '',
  cv_url: '',
};

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = process.env.ADMIN_NAME || 'Portfolio Admin';
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    console.log(`[admin] ${email} already exists — password left unchanged`);
    return;
  }
  if (password.length < 10) {
    console.warn('[admin] ADMIN_PASSWORD missing or shorter than 10 characters — skipping admin user; set it in .env.local and re-run');
    return;
  }
  await prisma.adminUser.create({ data: { email, name, passwordHash: await hashPassword(password) } });
  console.log(`[admin] created ${email}`);
}

async function seedSettings() {
  for (const [key, value] of Object.entries(SETTINGS)) {
    await prisma.siteSetting.upsert({ where: { key }, create: { key, value }, update: {} });
  }
}

async function seedGithubSnapshot() {
  const user = readJson('user.json');
  const repos = readJson('repos.json');
  const readmes = readJson('readmes.json');

  const existingProfile = await prisma.githubProfile.findUnique({ where: { id: 1 } });
  if (!existingProfile) {
    await prisma.githubProfile.create({
      data: {
        id: 1,
        login: user.login,
        name: fixMojibake(user.name || null),
        bio: fixMojibake(user.bio || null),
        avatarUrl: user.avatar_url || null,
        htmlUrl: user.html_url,
        publicRepos: user.public_repos ?? repos.length,
        followers: user.followers ?? 0,
        following: user.following ?? 0,
        githubCreatedAt: parseDate(user.created_at),
        source: 'seed',
      },
    });
  }

  let created = 0;
  for (const r of repos) {
    const exists = await prisma.githubRepo.findUnique({ where: { githubId: r.id }, select: { id: true } });
    if (exists) continue;
    const readme = typeof readmes[r.name] === 'string' ? readmes[r.name] : '';
    await prisma.githubRepo.create({
      data: {
        githubId: r.id,
        name: r.name,
        fullName: r.full_name,
        description: fixMojibake(r.description || null),
        htmlUrl: r.html_url,
        homepage: r.homepage || null,
        language: r.language || null,
        topics: r.topics || [],
        stars: r.stargazers_count ?? 0,
        forks: r.forks_count ?? 0,
        openIssues: r.open_issues_count ?? 0,
        sizeKb: r.size ?? 0,
        defaultBranch: r.default_branch || null,
        archived: Boolean(r.archived),
        isFork: Boolean(r.fork),
        license: r.license?.spdx_id || r.license?.name || null,
        githubCreatedAt: parseDate(r.created_at),
        pushedAt: parseDate(r.pushed_at),
        githubUpdatedAt: parseDate(r.updated_at),
        readmeExcerpt: readme ? stripMarkdown(readme, 320) : null,
      },
    });
    created += 1;
  }
  console.log(`[github] profile ${existingProfile ? 'kept' : 'seeded'} · ${created} new repos (${repos.length} in snapshot)`);
}

async function seedProjects() {
  for (const p of PROJECTS) {
    const data = { ...p };
    await prisma.project.upsert({
      where: { slug: p.slug },
      create: data,
      update: data,
    });
  }
  console.log(`[projects] upserted ${PROJECTS.length} curated case studies`);
}

async function seedProjectShots() {
  const shots = [
    { slug: 'student-bridge', file: 'student-bridge-signin.jpg', caption: 'Student Bridge sign-in screen on the live deployment' },
    { slug: 'schoollink-admin', file: 'schoollink-admin-signin.jpg', caption: 'SchoolLink Admin console sign-in on GitHub Pages' },
    { slug: 'aurevia', file: 'aurevia-dashboard.jpg', caption: 'AUREVIA owner dashboard in the demo workspace' },
    { slug: 'docintel', file: 'docintel-landing.jpg', caption: 'DocIntel landing page on the live deployment' },
  ];
  let created = 0;
  for (const s of shots) {
    const project = await prisma.project.findUnique({ where: { slug: s.slug }, select: { id: true, _count: { select: { screenshots: true } } } });
    if (!project || project._count.screenshots > 0) continue;
    const buffer = readFileSync(path.join(dataDir, 'screenshots', s.file));
    const media = await prisma.media.create({
      data: { filename: s.file, mimeType: 'image/jpeg', size: buffer.byteLength, sha256: createHash('sha256').update(buffer).digest('hex'), kind: 'image', data: buffer },
      select: { id: true },
    });
    await prisma.screenshot.create({ data: { projectId: project.id, mediaId: media.id, caption: s.caption, sortOrder: 0 } });
    created += 1;
  }
  console.log(`[shots] ${created} new project screenshots (existing screenshots are left untouched)`);
}

const ASSET_OVERRIDES = {
  'miskrdires1-ctrl/aurevia|AUREVIA-Mobile-v1.1-debug.apk': {
    appName: 'AUREVIA Mobile — Staff App',
    packageName: 'com.aurevia.app',
    versionName: '1.1.0',
    versionCode: null,
    pinned: true,
    notes: 'Debug-signed staff build for waiters, kitchen, cashiers and reception, wired to the AUREVIA API. Android 7.0+; set your API address on the sign-in screen.',
  },
  'miskrdires1-ctrl/aurevia|AUREVIA-Mobile-v1.0-debug.apk': {
    appName: 'AUREVIA Mobile — early build',
    packageName: 'com.aurevia.app',
    versionName: '1.0.0',
    versionCode: 1,
    pinned: false,
    notes: 'Early debug-signed build from before v1.1.0; superseded by the v1.1.0 APK.',
  },
  'miskrdires1-ctrl/aurevia-prototypes|HotelOrder-v1.0-debug.apk': {
    appName: 'HotelOrder',
    packageName: 'com.hotelorder.app',
    versionName: '0.1.0',
    versionCode: null,
    pinned: false,
    notes: 'First hotel/restaurant menu and order prototype (2026-12-15), debug-signed.',
  },
  'miskrdires1-ctrl/aurevia-prototypes|RobustaCoffee-v1.0-debug.apk': {
    appName: 'Robusta Coffee',
    packageName: 'com.hotelorder.app',
    versionName: '0.1.0',
    versionCode: null,
    pinned: false,
    notes: 'Coffee-house menu variant of the first prototype (2026-12-16), debug-signed.',
  },
};

async function seedApks() {
  const releases = readJson('releases.json');
  const manifest = readJson('apks.json');
  const projects = await prisma.project.findMany({ where: { githubRepo: { not: null } }, select: { id: true, githubRepo: true } });
  const projectByRepo = new Map(projects.map((p) => [p.githubRepo, p.id]));

  const manifestByRelease = new Map();
  for (const m of manifest.releases || []) {
    const match = /github\.com\/([^/]+\/[^/]+)\/releases\/tag\/(.+)$/.exec(m.url || '');
    if (match) manifestByRelease.set(`${match[1]}|${match[2]}`, m);
  }

  let newReleases = 0;
  let newAssets = 0;
  let newPinned = 0;

  for (const entry of releases) {
    const fullRepo = `miskrdires1-ctrl/${entry.repo}`;
    const r = entry.release;
    const key = `${fullRepo}|${r.tag_name}`;
    const manifestRelease = manifestByRelease.get(key);
    const projectId = projectByRepo.get(fullRepo) ?? null;
    const featured = (fullRepo === 'miskrdires1-ctrl/aurevia' && r.tag_name === 'v1.1.0') || r.tag_name === 'schoollink-v2.7.0';

    let release = await prisma.apkRelease.findUnique({ where: { githubRepo_tagName: { githubRepo: fullRepo, tagName: r.tag_name } } });
    if (!release) {
      release = await prisma.apkRelease.create({
        data: {
          githubRepo: fullRepo,
          githubReleaseId: r.id,
          tagName: r.tag_name,
          name: fixMojibake(r.name || r.tag_name),
          body: fixMojibake(r.body || null),
          htmlUrl: r.html_url || null,
          prerelease: Boolean(r.prerelease),
          draft: Boolean(r.draft),
          publishedAt: parseDate(r.published_at || r.created_at),
          source: 'github',
          featured,
          projectId,
        },
      });
      newReleases += 1;
    } else if (!release.projectId && projectId) {
      await prisma.apkRelease.update({ where: { id: release.id }, data: { projectId } });
    }

    for (const a of r.assets || []) {
      if (!/\.apk$/i.test(a.name)) continue;
      const exists = await prisma.apkAsset.findUnique({ where: { githubAssetId: a.id }, select: { id: true } });
      if (exists) continue;
      const m = manifestRelease?.assets?.find((x) => x.name === a.name || x.downloadUrl === a.browser_download_url);
      const override = ASSET_OVERRIDES[`${fullRepo}|${a.name}`] ?? {};
      const sha256 = m?.sha256 || (a.digest ? String(a.digest).replace(/^sha256:/i, '') : null) || null;
      const versionCode = Number.isFinite(Number(m?.versionCode)) && Number(m?.versionCode) > 0 ? Number(m.versionCode) : (override.versionCode ?? null);
      const pinned = override.pinned === true || a.name === 'SchoolLink-2.7.0-release.apk';
      if (pinned) newPinned += 1;

      await prisma.apkAsset.create({
        data: {
          releaseId: release.id,
          githubAssetId: a.id,
          name: a.name,
          label: m?.label || override.appName || null,
          size: a.size || Number(m?.sizeBytes) || 0,
          contentType: a.content_type || 'application/vnd.android.package-archive',
          downloadUrl: a.browser_download_url || m?.downloadUrl,
          digest: a.digest || (sha256 ? `sha256:${sha256}` : null),
          downloadCount: a.download_count ?? 0,
          githubUpdatedAt: parseDate(a.updated_at),
          appName: m?.label || override.appName || titleFromFile(a.name),
          packageName: m?.package || override.packageName || null,
          versionName: m?.versionName || override.versionName || parseVersion(a.name),
          versionCode,
          builtAt: parseBuilt(m?.built) || null,
          sha256,
          pinned,
          notes: fixMojibake(m?.note || override.notes || null),
        },
      });
      newAssets += 1;
    }
  }
  console.log(`[apks] ${newReleases} new releases · ${newAssets} new APK assets (${newPinned} pinned)`);
}

async function seedExperience() {
  if ((await prisma.experienceItem.count()) > 0) {
    console.log('[experience] entries already exist — skipped');
    return;
  }
  for (const e of EXPERIENCE) await prisma.experienceItem.create({ data: e });
  console.log(`[experience] seeded ${EXPERIENCE.length} entries`);
}

async function seedSkills() {
  if ((await prisma.skillCategory.count()) > 0) {
    console.log('[skills] categories already exist — skipped');
    return;
  }
  let total = 0;
  for (let i = 0; i < SKILLS.length; i += 1) {
    const c = SKILLS[i];
    await prisma.skillCategory.create({
      data: {
        name: c.name,
        description: c.description,
        sortOrder: i,
        skills: { create: c.skills.map((s, j) => ({ name: s.name, level: s.level, evidence: s.evidence, sortOrder: j })) },
      },
    });
    total += c.skills.length;
  }
  console.log(`[skills] seeded ${SKILLS.length} categories, ${total} skills`);
}

async function seedCertificates() {
  const certs = readJson('certificates.json');
  let created = 0;
  for (let i = 0; i < certs.length; i += 1) {
    const c = certs[i];
    const existing = await prisma.certificate.findFirst({ where: { title: c.title, issuer: c.issuer }, select: { id: true } });
    if (existing) continue;
    const buffer = readFileSync(path.join(dataDir, 'certificates', c.file));
    const media = await prisma.media.create({
      data: { filename: c.file, mimeType: 'image/jpeg', size: buffer.byteLength, sha256: createHash('sha256').update(buffer).digest('hex'), kind: 'image', data: buffer },
      select: { id: true },
    });
    await prisma.certificate.create({
      data: {
        title: c.title,
        issuer: c.issuer,
        issuedAt: c.issuedAt ? new Date(`${c.issuedAt}T00:00:00Z`) : null,
        credentialId: c.credentialId || null,
        credentialUrl: c.credentialUrl || null,
        description: c.description || null,
        mediaId: media.id,
        published: true,
        sortOrder: (i + 1) * 10,
      },
    });
    created += 1;
  }
  console.log(`[certificates] ${created} new · ${certs.length} in seed (existing certificates are left untouched)`);
}

async function main() {
  console.log('Seeding portfolio database…');
  await seedAdmin();
  await seedSettings();
  await seedProjects();
  await seedProjectShots();
  await seedGithubSnapshot();
  await seedApks();
  await seedExperience();
  await seedSkills();
  await seedCertificates();

  const [projects, repos, apkReleases, apkAssets, certs, messages] = await Promise.all([
    prisma.project.count(),
    prisma.githubRepo.count(),
    prisma.apkRelease.count(),
    prisma.apkAsset.count(),
    prisma.certificate.count(),
    prisma.contactMessage.count(),
  ]);
  console.log(`Done. projects=${projects} repos=${repos} apkReleases=${apkReleases} apkAssets=${apkAssets} certificates=${certs} messages=${messages}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
