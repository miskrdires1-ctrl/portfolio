import { getProjectArchitecture } from './architecture';
import type { ProjectArchitecture } from './architecture';

export type CategoryId = 'all' | 'web' | 'android' | 'education' | 'business';
export type CategoryKey = Exclude<CategoryId, 'all'>;

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'web', label: 'Web Applications' },
  { id: 'android', label: 'Android' },
  { id: 'education', label: 'Education Technology' },
  { id: 'business', label: 'Business Systems' },
];

export const CATEGORY_LABEL: Record<CategoryId, string> = {
  all: 'All Projects',
  web: 'Web Applications',
  android: 'Android',
  education: 'Education Technology',
  business: 'Business Systems',
};

export interface StackFilter {
  id: string;
  label: string;
  test: (tech: string) => boolean;
}

// Each filter is evaluated against the project's own stack entries (display stack).
export const STACK_FILTERS: StackFilter[] = [
  { id: 'react', label: 'React', test: (t) => /\breact\b/i.test(t) || /next\.?js/i.test(t) },
  { id: 'nextjs', label: 'Next.js', test: (t) => /next\.?js/i.test(t) },
  { id: 'nodejs', label: 'Node.js', test: (t) => /\bnode\.?js\b/i.test(t) || /nestjs/i.test(t) || /\bexpress\b/i.test(t) },
  { id: 'python', label: 'Python', test: (t) => /\bpython\b|fastapi|django|flask/i.test(t) },
  { id: 'kotlin', label: 'Kotlin', test: (t) => /\bkotlin\b/i.test(t) },
  { id: 'postgresql', label: 'PostgreSQL', test: (t) => /postgres/i.test(t) },
  { id: 'mysql', label: 'MySQL', test: (t) => /mysql/i.test(t) },
  { id: 'docker', label: 'Docker', test: (t) => /\bdocker\b/i.test(t) },
  { id: 'cloudflare', label: 'Cloudflare', test: (t) => /cloudflare/i.test(t) },
];

export interface Decision {
  title: string;
  detail: string;
}

export interface ProjectMeta {
  categories: CategoryKey[];
  /** Optional curated stack used for display and stack filters; defaults to the stored techStack. */
  stack?: string[];
  contribution: string;
  problem: string;
  approach: string;
  decisions: Decision[];
}

// Editorial metadata keyed by project slug. Add an entry here (and an architecture file) when a new
// project is registered in the database; unknown slugs fall back to their stored fields.
export const PROJECT_META: Record<string, ProjectMeta> = {
  'student-bridge': {
    categories: ['education', 'web'],
    stack: ['Next.js', 'TypeScript', 'Cloudflare Pages', 'Edge Worker', 'Cloudflare R2'],
    contribution:
      'Full-stack developer — built the sender and receiver interfaces (enrollment with webcam capture, batches, credential directory, bulk import), the ID card designer, bulk imposition and print engine, and shipped the product on Cloudflare Pages with an Edge Worker and R2 storage.',
    problem:
      'Schools hold tens of thousands of student records across spreadsheets and paper forms; producing accurate, print-ready ID cards meant manual data entry, mismatched photos and weeks of rework every term.',
    approach:
      'Split the workflow into a sender side (enroll students, capture photos live, push batches) and a receiver side (search the credential directory, import spreadsheets, design the card, impose and print), on one deployment with role-based access.',
    decisions: [
      {
        title: 'Roles split the workflow',
        detail:
          'Sender routes (/sender) and receiver routes (/students, /bulker, /print-engine, /designer) are separate surfaces, so data entry and card production can run in parallel without stepping on each other.',
      },
      {
        title: 'Direct webcam capture',
        detail:
          'The photo is attached to the student record straight from the webcam with no intermediate editing dialog, removing the main bottleneck in bulk enrollment.',
      },
      {
        title: 'Cloudflare Pages + Edge Worker + R2',
        detail:
          'The UI is served from Cloudflare Pages, the API runs as an Edge Worker, live student data is served as JSON and photos / supporting files live in R2 — no separate origin server to maintain.',
      },
      {
        title: 'Bulk import with column matching',
        detail:
          'Excel / CSV import matches columns automatically and handles duplicates, so schools can onboard existing lists without reshaping them to a fixed template.',
      },
    ],
  },
  aurevia: {
    categories: ['business', 'web', 'android'],
    contribution:
      'Full-stack and Android developer — built the NestJS API and multi-tenant schema, the Next.js operator console, the Kotlin / Compose staff app and the tokenised guest QR page, and shipped the debug-signed staff APK on the v1.1.0 GitHub release with 67 JVM unit tests behind it.',
    problem:
      'Restaurants and hotels were running orders, the kitchen, cash and guest payments on paper and chat: guests could not see order status, and owners had no live view across branches.',
    approach:
      'One API as the single source of truth for permissions and money with four surfaces (MANAGE console, MOBILE staff app, GUEST QR page, API), and guest payments verified by a proof photo instead of a payment gateway.',
    decisions: [
      {
        title: 'Idempotent payments',
        detail:
          'Payment requests carry a payreq-<id> key; recording the money as received twice is rejected with 409, so double taps or retries cannot double-count revenue.',
      },
      {
        title: 'Tenant isolation in the database',
        detail:
          'Multi-tenancy uses PostgreSQL row-level security; owner, manager, finance and platform-admin accounts are routed to the web console with their mobile session revoked.',
      },
      {
        title: 'Offline only where it is safe',
        detail:
          'The staff app caches data in Room and queues non-financial waiter transitions, but financial actions are never queued offline — they are verified server-side.',
      },
      {
        title: 'Human-verified proof photos',
        detail:
          'Guests pay into the business’s own Telebirr, CBE Birr, BOA or bank accounts; the waiter photographs the confirmation, the API checks magic bytes and size, and the cashier verifies it before a receipt is issued.',
      },
    ],
  },
  'school-apks': {
    categories: ['android', 'education'],
    contribution:
      'Android build and release engineer — maintains the campus-specific builds (YMS Kidane, Asrat and Tibebu, Sena Yerosen, the SOA branches and SchoolLink), signs every APK and publishes each release with its size, build date and SHA-256 checksum plus the machine-readable apks.json manifest.',
    problem:
      'Schools needed a dependable offline QR attendance app for each campus, but every school and branch required its own installable build and a trustworthy download with a verifiable checksum.',
    approach:
      'Publish every signed APK as a GitHub Release asset with a machine-readable manifest, then import that manifest into this portfolio so downloads are direct and searchable.',
    decisions: [
      {
        title: 'Per-campus package IDs',
        detail:
          'Each campus has its own applicationId (com.yms.academy.*, com.schoollink.commbook, com.example.qrattendancemanager) so builds install side by side and each build is locked to its school.',
      },
      {
        title: 'Offline-first Room database',
        detail:
          'The QR attendance app scans against an on-device Room database and queues attendance events, so gates keep working without a network.',
      },
      {
        title: 'Cross-gate presence',
        detail:
          'A unique school + date + student + event index makes the first gate’s scan win, and other gates receive snapshot deltas every 15 seconds.',
      },
      {
        title: 'Checksums on every build',
        detail:
          'Every APK is signed and published with its SHA-256 checksum so a school can verify the exact build it installs.',
      },
    ],
  },
  nexora: {
    categories: ['business', 'web'],
    contribution:
      'Full-stack developer — structured the monorepo (apps/web, apps/api, shared packages, Docker stack), built the NestJS REST API under /api/v1 with Swagger docs, the Prisma data layer spanning a PostgreSQL primary and MySQL compatibility adapter, and the GitHub Actions CI/CD pipeline.',
    problem:
      'Multi-tenant workforce and operations management needs a codebase where web, API and database evolve together without validation rules or types drifting apart.',
    approach:
      'A single TypeScript monorepo: a Next.js 15 web app, a NestJS API backed by Prisma, shared Zod schemas and types in workspace packages, and Docker Compose for the full stack.',
    decisions: [
      {
        title: 'Shared contracts',
        detail:
          'Enums, interfaces, Zod validation schemas and configuration constants live in packages/ and are imported by both the web app and the API, so validation rules cannot drift.',
      },
      {
        title: 'PostgreSQL primary, MySQL adapter',
        detail:
          'PostgreSQL is the primary database; a MySQL compatibility adapter lets the same Prisma layer target MySQL where a deployment requires it.',
      },
      {
        title: 'One-command self-hosting',
        detail:
          'Dockerfiles for both apps plus a docker-compose stack (PostgreSQL, MySQL, API, web) let anyone run the whole platform locally or on a server.',
      },
      {
        title: 'Documented API',
        detail: 'The REST API lives under /api/v1 with Swagger documentation at /api/docs, so the surface is explorable.',
      },
    ],
  },
  'schoollink-admin': {
    categories: ['education', 'web'],
    contribution:
      'Front-end developer — built and published the administrator console for approvals, people and attendance as a compiled single-page build served from GitHub Pages.',
    problem:
      'SchoolLink administrators needed one place to review approvals, people and attendance, and the console had to be simple to publish and open from anywhere.',
    approach:
      'Ship the console as a compiled single-page app (index.html shell + hashed JS / CSS bundle) on GitHub Pages with .nojekyll, so the published build is the live site.',
    decisions: [
      {
        title: 'Static single-page build',
        detail: 'A compiled bundle keeps the console fast to load and deployable to GitHub Pages with no server.',
      },
      {
        title: 'Honest scope',
        detail:
          'The repository has no README and the shipped build has no connected backend, so the case study and architecture show only what the build actually contains — anything else is labelled proposed.',
      },
      {
        title: 'Shared branding',
        detail: 'The console keeps SchoolLink’s dark navy theme with its Inter and Outfit typography.',
      },
    ],
  },
  docintel: {
    categories: ['business', 'web'],
    contribution:
      'Full-stack developer — built the upload and processing pipeline: unpdf text extraction and Tesseract.js OCR, LLM field extraction validated with Zod plus a deterministic regex fallback, per-field confidence with source tracking, summaries, search, Q&A and presigned R2 uploads.',
    problem:
      'Invoices, contracts and scans arrive as PDFs and images; pulling structured data out of them by hand is slow and error-prone, and raw model output alone is not reliable enough to trust blindly.',
    approach:
      'A transparent pipeline — read the embedded text or OCR the scan, extract fields with an LLM (or deterministic regex rules when no model is configured), validate everything with Zod and store each field with its confidence and source for review.',
    decisions: [
      {
        title: 'Validate model output',
        detail:
          'LLM responses are validated with Zod before they are stored, and every field keeps its confidence and source so low-confidence values can be reviewed.',
      },
      {
        title: 'Deterministic fallback',
        detail:
          'Without a configured model a regex extractor produces the same result shape, so the pipeline never depends on an external key to work.',
      },
      {
        title: 'Direct-to-R2 uploads with a local fallback',
        detail:
          'When R2 is configured the browser uploads with a presigned PUT so the file never passes through the API; otherwise a multipart route writes to local disk.',
      },
      {
        title: 'Reprocess any document',
        detail:
          'Each document can be reprocessed with one click, with live stage progress shown during extraction and OCR.',
      },
    ],
  },
  'my-projects': {
    categories: ['education', 'web'],
    stack: ['Next.js', 'TypeScript', 'Prisma', 'Vercel'],
    contribution:
      'Full-stack developer — kept the earlier Student Bridge deployment online as a working reference build covering student data transfer, photo management, ID card design, bulk imposition and print production.',
    problem:
      'While Student Bridge evolved into the current student-bridge platform, teams still needed a working reference deployment of the original workflow.',
    approach:
      'Keep the earlier Next.js + Prisma deployment online as a live snapshot and point to student-bridge as the current source of truth.',
    decisions: [
      {
        title: 'One source of truth',
        detail:
          'The snapshot is intentionally frozen; new work happens in student-bridge, and this deployment stays online as a reference.',
      },
      {
        title: 'Clear case-study scope',
        detail: 'The case study names exactly what the snapshot contains — the same core workflows as the main repository.',
      },
    ],
  },
  'silicon-labs-checklist': {
    categories: ['education', 'business', 'web'],
    contribution:
      'Front-end developer — digitised the official school configuration checklist and approval record as a single-page dashboard with PASS / Configured / APPROVED status controls, progress tracking, light and obsidian themes, and Supabase persistence.',
    problem:
      'The official “Silicon Labs School System Configuration — Configuration Checklist & Approval Record”, used between school assessment and go-live, was a paper form with no live progress or approval trail.',
    approach:
      'A field-ready single-page HTML / JavaScript dashboard that mirrors the form item by item, tracks progress per status and stores its records in Supabase.',
    decisions: [
      {
        title: 'Status model',
        detail:
          'Each item moves through PASS, Configured or APPROVED; progress fills and status chips give an at-a-glance read of how close a school is to go-live.',
      },
      {
        title: 'Two-theme 60-30-10 design',
        detail:
          'White canvas, black structure and a lemon-green action accent, with a one-click switch to an obsidian dark theme for field use.',
      },
      {
        title: 'Supabase storage',
        detail: 'Records live in Supabase so the checklist can be worked on from any device.',
      },
    ],
  },
  'aurevia-prototypes': {
    categories: ['android', 'business'],
    contribution:
      'Android developer — built HotelOrder v1.0 (2026-12-15) and RobustaCoffee v1.0 (2026-12-16), the first standalone menu and ordering prototypes that led to AUREVIA MOBILE, and kept the binaries as the prototypes-v1.0 release assets.',
    problem: 'Before AUREVIA, the hotel / restaurant ordering concept had to be tested quickly on real Android devices.',
    approach:
      'Two small standalone Kotlin apps — a hotel / restaurant menu prototype and a coffee-house rebrand — shipped as debug APKs, then folded into the AUREVIA codebase as the product matured.',
    decisions: [
      {
        title: 'Prototype first, platform later',
        detail:
          'HotelOrder and RobustaCoffee validated the menu and ordering flow before the NestJS API and the multi-surface platform existed.',
      },
      {
        title: 'Binaries kept as release assets',
        detail:
          'The source tree was folded into the AUREVIA codebase; this repository keeps the debug-signed APKs (prototypes-v1.0) for reference.',
      },
    ],
  },
};

export function categoriesForFallback(storedCategory: string): CategoryKey[] {
  const c = storedCategory.toLowerCase();
  if (c.includes('android')) return ['android'];
  return ['web'];
}

/** Quick-tunnel URLs are temporary and usually dead — never present them as a live demo. */
export function sanitizeLiveUrl(url: string | null): string | null {
  if (!url) return null;
  if (/trycloudflare\.com/i.test(url)) return null;
  return url;
}

export function stackMatches(stack: string[], filterId: string) {
  const f = STACK_FILTERS.find((s) => s.id === filterId);
  if (!f) return false;
  return stack.some((t) => f.test(t));
}

export interface CatalogShot {
  id: string;
  url: string;
  caption: string | null;
}

export interface CatalogProject {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  description: string;
  storedCategory: string;
  status: string;
  year: number | null;
  featured: boolean;
  categories: CategoryKey[];
  stack: string[];
  contribution: string;
  problem: string;
  approach: string;
  decisions: Decision[];
  features: string[];
  architectureNotes: string[];
  role: string | null;
  language: string | null;
  pushedAt: string | null;
  apkCount: number;
  shots: CatalogShot[];
  liveUrl: string | null;
  liveLabel: string | null;
  liveNote: string | null;
  repoUrl: string | null;
  githubRepo: string | null;
  updatedAt: string;
  architecture: ProjectArchitecture;
}

export interface CatalogProjectInput {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  description: string;
  category: string;
  status: string;
  year: number | null;
  featured: boolean;
  sortOrder: number;
  githubRepo: string | null;
  liveUrl: string | null;
  liveLabel: string | null;
  liveNote: string | null;
  techStack: string[];
  language?: string | null;
  pushedAt?: Date | string | null;
  screenshotUrl?: string | null;
  screenshotCaption?: string | null;
  apkCount?: number;
  role: string | null;
  architecture: string[];
  features: string[];
  repoUrl: string | null;
  updatedAt: Date | string;
  shots?: CatalogShot[];
}

export function buildProjectCatalog(projects: CatalogProjectInput[]): CatalogProject[] {
  return projects.map((p) => {
    const meta = PROJECT_META[p.slug];
    const stack = meta?.stack && meta.stack.length > 0 ? meta.stack : p.techStack;
    const liveUrl = sanitizeLiveUrl(p.liveUrl);
    const decisions = meta?.decisions ?? [];
    const categories = meta?.categories ?? categoriesForFallback(p.category);
    const inputShots = p.shots ?? [];
    return {
      slug: p.slug,
      title: p.title,
      tagline: p.tagline,
      summary: p.summary,
      description: p.description,
      storedCategory: p.category,
      status: p.status,
      year: p.year,
      featured: p.featured,
      categories,
      stack,
      contribution: meta?.contribution ?? p.summary,
      problem: meta?.problem ?? p.summary,
      approach: meta?.approach ?? (p.architecture[0] ?? p.summary),
      decisions,
      features: p.features,
      architectureNotes: p.architecture,
      role: p.role,
      language: p.language ?? null,
      pushedAt: p.pushedAt ? new Date(p.pushedAt).toISOString() : null,
      apkCount: p.apkCount ?? 0,
      shots:
        inputShots.length > 0
          ? inputShots
          : p.screenshotUrl
            ? [{ id: `${p.slug}-shot-0`, url: p.screenshotUrl, caption: p.screenshotCaption ?? null }]
            : [],
      liveUrl,
      liveLabel: liveUrl ? p.liveLabel : null,
      liveNote: liveUrl ? p.liveNote : null,
      repoUrl: p.repoUrl,
      githubRepo: p.githubRepo,
      updatedAt: p.updatedAt instanceof Date ? p.updatedAt.toISOString() : String(p.updatedAt),
      architecture: getProjectArchitecture(p.slug, {
        title: p.title,
        techStack: stack,
        architecture: p.architecture,
      }),
    };
  });
}
