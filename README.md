# miskrdires1-ctrl — Portfolio

A working developer portfolio and admin console for **miskrdires1-ctrl**: every public GitHub repository, curated project case studies, a real APK library with checksums, verified certificates, skills, experience and a spam-protected contact inbox — all managed from a PostgreSQL-backed dashboard without editing source code.

Built with **Next.js 15 (App Router) + TypeScript**, **Tailwind CSS v4**, **Prisma + PostgreSQL**, and deployable on **Vercel + Neon** (or any Node host / Cloudflare).

---

## What is in the site

| Page | What it shows |
| --- | --- |
| `/` Home | Hero with availability + CV download, real stats, About Me, featured case studies, skills / APK / experience / certificates panels, live deployments and GitHub strip |
| `/about` About | Background, availability, capabilities, working approach |
| `/projects` Projects | Curated case studies first, then the full GitHub repository index (synced) |
| `/projects/[slug]` Project detail | Case study, features, architecture, screenshots, tech stack, links to code and live app |
| `/android` Android Apps | APK library: real builds from GitHub Releases, sizes, versions, package names, SHA-256, release dates, direct downloads, search/filter, plus an in-browser SHA-256 verifier for downloaded files |
| `/skills` Skills | Skill categories with evidence, plus a language footprint computed from synced repositories |
| `/experience` Experience | Timeline of real project engagements |
| `/certificates` Certificates | Only credentials with a real verification link carry the “Verified” badge |
| `/contact` Contact | Working contact form (server-validated, honeypot, time trap, rate limited) + direct links |
| `/admin` Admin console | Dashboard to manage everything below (login required) |

Public pages are server-rendered, responsive (desktop / tablet / mobile), with per-page metadata, Open Graph + Twitter images, `sitemap.xml`, `robots.txt` and JSON-LD structured data.

### Design and theme

The public site uses a dark, lime-accented theme (Playfair Display headings + Poppins body, frosted glass panels with tactile hover/press micro-interactions) and a light theme toggle in the navigation bar; the choice is stored in `localStorage` (`pf-theme`) and applied before first paint. Scroll reveals are CSS transitions driven by a tiny IntersectionObserver — no animation library ships to the browser — and respect `prefers-reduced-motion`.

Conversion stays one click away: a lime **Start a project** button and a **Copy email** button sit in the hero, a copy-email icon lives in the navbar, and a fixed mobile bar keeps **Copy email** / **Let's talk** visible on every public page. The hero image ships as WebP (`srcset` 640w / 1280w) with a JPEG fallback.

**Live proof:** `/android#verify` includes a client-side **APK verifier** — drop a downloaded `.apk` and the browser hashes it with Web Crypto (SHA-256) and matches it against every checksum published in the catalog. Files never leave the device.

**Download CV** links to `GET /api/cv`, which generates a PDF from the database (settings, experience, skills, selected projects) with `pdfkit`. Set the *CV link override* setting to point the button at an external CV instead.

### Live links policy

Every “live” button opens the actual deployed application in a new tab. Nothing is a screenshot pretending to be a demo — projects without a real deployment show their GitHub source and APK instead.

## Admin dashboard (`/admin`)

Everything on the public site can be changed here without touching code:

- **Projects** — create/edit case studies, publish or hide, mark featured, set links and tech stack.
- **Screenshots** — upload PNG/JPEG/WebP (resized in the browser when large), reorder, caption, or point to an external image URL. Images are stored in PostgreSQL and served from `/api/media/[id]` with immutable caching.
- **APK Library** — every release and APK imported from GitHub. Edit app name, package, version, download URL, notes; pin, hide, or remove entries. Add manual entries for APKs hosted elsewhere. **Publish an .apk straight to a GitHub Release** from the dashboard (requires a `GITHUB_TOKEN` with Contents write) and it re-syncs automatically.
- **GitHub sync** — one click pulls profile, public repositories, languages, README excerpts, release tags and APK assets via the GitHub REST API. Admin flags (hidden, pinned, featured) and curated APK details survive re-syncs.
- **Certificates** — add/edit/delete credentials with image upload and verification URL.
- **Experience** and **Skills** — full CRUD with ordering.
- **Messages** — inbox for contact-form submissions with status workflow (new / read / replied / archived / spam) and email reply shortcut.
- **Settings** — site title, tagline, display name, role/headline, contact email, phone, GitHub username, location, availability, social URLs (LinkedIn, X/Twitter, Telegram, YouTube), CV link override, contact intro; change admin password.

Authentication uses database-backed sessions (`pf_session` HTTP-only cookie, SHA-256 token hash in the `Session` table), **scrypt** password hashes with a per-password salt, and throttled login attempts.

## GitHub integration

- `GET /users/:username`, `/users/:username/repos`, `/repos/:owner/:repo/languages`, releases and the `school-apks` APK manifest are fetched server-side (`src/lib/github.ts`).
- A fine-grained token with **public read** raises the API rate limit. For publishing APKs from the dashboard the token needs **Contents: Read and write** on the target repositories.
- Without `GITHUB_TOKEN`, sync still works within GitHub's unauthenticated rate limits; publishing is disabled.
- The repository ships with `prisma/seed-data/` — a snapshot of the public GitHub data (profile, 10 repos with languages, releases, APK manifest) — so a fresh database can be seeded offline with `npm run db:seed`. Pressing **Sync from GitHub** in the dashboard replaces it with live data.

## Contact system

`POST /api/contact` (`src/app/api/contact/route.ts`):

1. JSON-only, 20 KB body cap.
2. Server-side validation with Zod (name, email, subject, message length; field-level errors).
3. Honeypot field (`website`) — bots get a fake success and nothing is stored.
4. Time trap — submissions faster than 2.5 s are rejected.
5. Per-IP rate limits (hashed IP, salted): 3 messages / 10 minutes and 10 / day, with `Retry-After`.
6. Messages are stored in PostgreSQL (`ContactMessage`) and shown in the admin inbox.
7. If `RESEND_API_KEY` + `CONTACT_TO_EMAIL` are set, an email notification is sent through Resend and the delivery status is recorded on the message.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15.5 (App Router, Server Components, Server Actions) |
| Language | TypeScript 5.7 |
| Styling | Tailwind CSS v4, custom UI primitives (`src/components/ui`) |
| Motion | CSS transitions + IntersectionObserver reveals (no animation runtime) |
| Icons | lucide-react |
| Database | PostgreSQL + Prisma 6 |
| Validation | Zod 4 |
| Email | Resend REST API (optional) |
| Local DB | `embedded-postgres` (no Docker required) |

## Local quick start

Requirements: Node.js 20+ (tested on 24) and npm.

```bash
npm install

# 1. Environment — copy the example and adjust
cp .env.example .env.local

# 2. Start the embedded PostgreSQL (port 54330, data in .pgdata/)
npm run db:dev            # keep this terminal running

# 3. Create the schema and seed the admin user, settings, projects, GitHub snapshot and APKs
npm run db:migrate
npm run db:seed

# 4. Run the site
npm run dev               # http://localhost:3001
```

The admin account is created from `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` in `.env.local` (password minimum 10 characters). Sign in at `http://localhost:3001/admin/login`.

Useful scripts:

| Script | Purpose |
| --- | --- |
| `npm run dev` | Dev server on port 3001 |
| `npm run build` / `npm run start` | Production build / server on port 3001 |
| `npm run db:dev` | Local embedded PostgreSQL on port 54330 |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Idempotent seed (skips existing rows) |
| `npm run db:studio` | Prisma Studio |

## Environment variables

See [`.env.example`](.env.example). Summary:

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `NEXT_PUBLIC_SITE_URL` | yes | Public origin for canonical URLs, sitemap, Open Graph |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | for seeding | Admin account created by `db:seed` |
| `GITHUB_USERNAME` | yes | GitHub account whose repositories are synced |
| `GITHUB_TOKEN` | optional | Raises rate limit; needed for publishing APKs from the dashboard |
| `IP_HASH_SALT` | recommended | Salt for hashing visitor IPs used in rate limiting |
| `RESEND_API_KEY` / `CONTACT_TO_EMAIL` / `CONTACT_FROM_EMAIL` | optional | Email notifications for contact messages |

## Deploying

Step-by-step instructions for **Vercel + Neon**, Cloudflare, and notes about the APK upload size limit are in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

Short version: create a Neon Postgres database, import this repository into Vercel, set the environment variables, run `npx prisma migrate deploy && npm run db:seed` against the Neon `DATABASE_URL`, and deploy. APKs larger than ~4.5 MB cannot be uploaded through a Vercel function — upload them in the GitHub Releases UI and press **Sync from GitHub** in `/admin/apks` (self-hosted / Cloudflare deployments can publish directly).

## Project layout

```
prisma/
  schema.prisma          # AdminUser, Session, Project, Screenshot, Media, Certificate,
                         # ExperienceItem, SkillCategory, Skill, GithubProfile, GithubRepo,
                         # ApkRelease, ApkAsset, ContactMessage, Setting
  migrations/            # SQL migrations (prisma migrate deploy)
  seed.mjs               # Idempotent seed from prisma/seed-data/*.json
  seed-data/             # Snapshot of public GitHub data used for offline seeding
scripts/embedded-pg.mjs  # Starts embedded PostgreSQL on port 54330
src/
  app/(site)/            # Public pages (home, about, projects, android, skills, ...)
  app/admin/             # Login + dashboard pages and server actions
  app/api/               # /api/contact, /api/cv, /api/health, /api/media/[id]
  components/site/       # Navbar, footer, cards, APK library, repo explorer, contact form
  components/admin/      # Admin shell, action forms, project/certificate/experience forms
  components/ui/         # Button, badge, card, fields
  lib/                   # auth, github, email, media, queries, settings, prisma, utils
```

## Notes

- Images are stored in PostgreSQL (`Media.data` bytes) — keep uploads reasonable (4 MB limit per image, larger images are downscaled in the browser first).
- `ContactMessage.ipHash` stores a salted SHA-256 prefix of the client IP, never the raw address.
- The site ships no fabricated credentials, employers, screenshots or testimonials; the Certificates page stays in an honest empty state until real certificates are added in the dashboard.
