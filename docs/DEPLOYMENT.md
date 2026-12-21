# Deployment guide

The portfolio is a standard Next.js 15 app with a PostgreSQL database (Prisma). The recommended production setup is **Vercel** (app) + **Neon** (serverless PostgreSQL). The same build also runs on any Node.js host, including behind Cloudflare.

---

## 1. Vercel + Neon (recommended)

### 1.1 Create the database (Neon)

1. Create a project at <https://console.neon.tech> (e.g. `portfolio`).
2. Copy the pooled connection string. It looks like:
   `postgresql://user:password@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require`
3. Use the **direct** (non-pooler) host for migrations if your plan provides one; the pooler URL also works for `prisma migrate deploy`.

### 1.2 Apply migrations and seed

Run once from your machine with the Neon URL:

```bash
# PowerShell:  $env:DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require"
export DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require"

npx prisma migrate deploy
npm run db:seed
```

`db:seed` creates the admin user from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (min 10 chars), default settings, the 9 curated projects, 5 experience entries, skill categories, and the GitHub snapshot (profile, repositories, releases, APK assets) from `prisma/seed-data/`. It is idempotent — existing rows are skipped, so it is safe to re-run. Make sure those environment variables are set in your shell (or in `.env.local`) before seeding.

### 1.3 Import the repository into Vercel

1. Push this repository to GitHub (`miskrdires1-ctrl/portfolio`).
2. In Vercel → **Add New → Project** → import the repository. Framework preset: **Next.js** (no build settings to change; `npm run build` is `prisma generate && next build`).
3. Add environment variables (Production and Preview):

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | Neon connection string |
   | `NEXT_PUBLIC_SITE_URL` | `https://<your-domain>` (e.g. `https://portfolio-miskrdires1.vercel.app`) |
   | `GITHUB_USERNAME` | `miskrdires1-ctrl` |
   | `GITHUB_TOKEN` | Fine-grained PAT — see below (optional but recommended) |
   | `IP_HASH_SALT` | Long random string (e.g. `openssl rand -hex 24`) |
   | `RESEND_API_KEY` | Optional — enables email notifications for contact messages |
   | `CONTACT_TO_EMAIL` | Optional — inbox that receives contact notifications |
   | `CONTACT_FROM_EMAIL` | Optional — e.g. `Portfolio <onboarding@resend.dev>` (Resend verified sender) |

   `ADMIN_EMAIL` / `ADMIN_PASSWORD` are only read by `npm run db:seed`; the deployed app authenticates against the hashed password in the `AdminUser` table.

4. Deploy. After the first deploy, set `NEXT_PUBLIC_SITE_URL` to the final domain and redeploy so canonical URLs, sitemap and Open Graph tags point to it.

### 1.4 GitHub token

Create a **fine-grained personal access token** (GitHub → Settings → Developer settings):

- Repository access: the repositories you want to sync/publish to (e.g. `aurevia`, `school-apks`, `student-bridge`, `nexora`, `docintel`, `portfolio`, …).
- Permissions: **Contents: Read and write** (read for sync; write lets the admin dashboard publish APKs to GitHub Releases). Metadata: Read is added automatically.
- Or a classic token with `public_repo` (`repo` for private repos).

Without a token, sync still works at GitHub's anonymous rate limit and APK publishing is disabled.

### 1.5 First login and live sync

1. Open `https://<your-domain>/admin/login` and sign in with the seeded admin account.
2. Go to **APK Library** (or the Dashboard) and press **Sync from GitHub** to replace the seeded snapshot with live repository data.
3. Add real screenshots/certificates from the dashboard as needed.

### 1.6 APK publishing size limit on Vercel

Vercel serverless functions reject request bodies over **~4.5 MB**. `next.config.ts` allows up to 90 MB for server actions, which works when self-hosting, but on Vercel the *Publish APK* form will only succeed for small files. For larger APKs:

- upload the `.apk` in the GitHub Releases UI (drag & drop), then press **Sync from GitHub** in `/admin/apks` — the release, asset, size, SHA-256 and manifest metadata are imported automatically; or
- deploy the app on a Node host / Cloudflare where larger uploads are allowed (the publish action reads the token and uploads straight to the GitHub Release API).

## 2. Self-hosted Node (optional)

```bash
npm ci
npm run build
NODE_ENV=production npm run start     # listens on :3001
```

Run behind a TLS-terminating reverse proxy (Caddy, nginx, Cloudflare Tunnel). Set the same environment variables, run `npx prisma migrate deploy` against your PostgreSQL, and consider a real PostgreSQL service instead of the bundled embedded one (the embedded server in `scripts/embedded-pg.mjs` is meant for local development).

## 3. Cloudflare (optional)

- **DNS / proxy / TLS:** put Cloudflare in front of Vercel or your Node host for DNS, caching of static assets and TLS.
- **Cloudflare Pages/Workers** can run this Next.js app with the OpenNext adapter (`@opennextjs/cloudflare`); the Prisma client needs a driver adapter for Workers connectivity (e.g. `@prisma/adapter-neon` or Hyperdrive + `@prisma/adapter-pg`). If you go this route, verify both `prisma migrate deploy` and the 90 MB action body limit on your plan before relying on direct APK publishing.
- **Tunnels:** the AUREVIA demo linked from the portfolio uses a Cloudflare Quick Tunnel (ephemeral URL). Replace it with a named tunnel or permanent hostname and update the project's *Live URL* in `/admin/projects` when a stable address is available.

## 4. Operations checklist

- [ ] `NEXT_PUBLIC_SITE_URL` equals the public origin (no trailing slash).
- [ ] `IP_HASH_SALT` is set to a unique random value in production.
- [ ] Admin password changed from the seed value (**Settings → Change admin password**).
- [ ] `GITHUB_TOKEN` scoped to only the repositories you need.
- [ ] Contact form tested end-to-end; optional Resend sender verified.
- [ ] `GET /api/health` returns `{"status":"ok","db":"up"}`.
- [ ] `/sitemap.xml`, `/robots.txt`, `/opengraph-image` return 200 on the public domain.

## 5. Backups

Everything except uploaded static code lives in PostgreSQL: projects, screenshots and certificate images (`Media.data`), APK metadata (files stay on GitHub Releases), messages and settings. A `pg_dump` of the database is a complete content backup.
