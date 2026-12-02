# Marelvi Impex SRL — Internal IT Support & Troubleshooting Portal

Production-ready, full-stack internal IT Helpdesk, Guided Troubleshooter, Bilingual Knowledge Base, Executive IT Operations Dashboard, Offline-First Smart Triage Assistant, and IT Asset Registry built for **Marelvi Impex SRL** (Rădăuți, Romania).

---

## Architecture & Tech Stack
- **Framework:** Next.js 15 (App Router) + TypeScript (strict mode)
- **UI & Styling:** Tailwind CSS + Lucide Icons + Recharts · Dark/Light mode · Corporate Navy/Slate branding
- **Database:** Prisma ORM v6 + SQLite (`file:./dev.db`) — structured for **1-line PostgreSQL migration**
- **Edge-Safe Auth & RBAC:**
  - `jose` HS256 JWT in `HttpOnly`, `SameSite=Lax` cookies verified inside Edge `src/middleware.ts`
  - `bcryptjs` and Prisma strictly confined to `export const runtime = "nodejs"` Route Handlers and Server Components
  - Roles: `EMPLOYEE`, `TECHNICIAN`, `ADMIN`
- **Bilingual (RO default / EN):** Cookie (`marelvi_lang`) + `localStorage` toggle translating both UI chrome and localized database content (`titleRo`/`titleEn`, `summaryRo`/`summaryEn`, `contentRo`/`contentEn`, `{ ro, en }` `stepsJson`)
- **Secure File Uploads:** Stored outside `/public` in `./uploads` (gitignored) with UUID filenames, MIME whitelist (`PNG`, `JPEG`, `WebP`, `PDF`), magic-byte checks, 5 MB limit, and authenticated path-traversal-safe `GET /api/uploads/[filename]`
- **Operational Governance:** Admin-only Global Audit & Activity Log (`/audit`) and OWASP formula-injection-safe CSV exports (`/api/export/tickets`, `/api/export/assets`)

---

## Local Development Setup

```bash
# 1. Clone and configure environment
cp .env.example .env

# 2. Install dependencies
npm install

# 3. Push schema & run idempotent seed (40 bilingual playbooks, 10 KB articles, 16 assets, 12 tickets)
npx prisma db push
npx prisma db seed

# 4. Start development server
npm run dev
```

Open `http://localhost:3000`.

### Seeded Demo Credentials
All three accounts are available via one-click quick-fill buttons on `/login`:

| Role | Email | Password | Auto-Routing Team |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@marelvi.ro` | `MarelviAdmin2026!` | Infrastructure (Firewalls, Servers, Storage, Networks, Routers, CCTV) |
| **IT Technician** | `tech@marelvi.ro` | `MarelviTech2026!` | Field Support (Datecs Fiscal, Office Printers, Laptops, PCs) |
| **Employee** | `employee@marelvi.ro` | `MarelviUser2026!` | Requester (Sales & Logistics) |

---

## Optional Live Gemini Upgrade (Smart Triage)

The **Smart Triage** floating assistant works **100% offline by default** using a deterministic Romanian + English weighted keyword/synonym scoring engine (`src/lib/triage/engine.ts`).

To enable live Gemini 2.0 Flash structured triage, add your key to `.env`:

```env
GEMINI_API_KEY="your-google-ai-studio-key"
```

If `GEMINI_API_KEY` is omitted or the API call fails/times out (8s), `/api/triage` automatically and transparently falls back to the offline engine.

---

## Testing & Verification

```bash
# Run unit & integration tests (Vitest)
npm test

# Lint check
npm run lint

# Production build & TypeScript check
npm run build
```

---

## Production Deployment (PostgreSQL + Persistent `./uploads`)

### 1. Switch Prisma to PostgreSQL (1-Line Change)
In `prisma/schema.prisma`, update the datasource provider:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### 2. Configure Production Environment Variables
```env
NODE_ENV="production"
DATABASE_URL="postgresql://marelvi_it:<STRONG_PASSWORD>@db.internal:5432/marelvi_it_support?schema=public"
AUTH_SECRET="<output of: openssl rand -base64 48>"
GEMINI_API_KEY="" # optional
```

### 3. Deploy Schema & Seed Baseline Playbooks
```bash
npx prisma generate
npx prisma db push
npx prisma db seed
npm run build
```

> **Note:** `prisma/seed.ts` uses idempotent `upsert` by `slug`/`email`/`assetTag`, so it is safe to run during deployments to update playbooks without duplicating records.

### 4. Persistent Volume Mount for `./uploads`
Runtime ticket attachments are saved to `./uploads` (outside `/public`) using UUID filenames. In Docker, Kubernetes, or a Linux VM, mount a persistent volume with write permissions for the Node.js process user:

```yaml
# Example docker-compose.yml service snippet
services:
  marelvi-it-portal:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env.production
    volumes:
      - /var/lib/marelvi-it/uploads:/app/uploads
    restart: unless-stopped
```

Back up both the PostgreSQL database and `/var/lib/marelvi-it/uploads` on your daily schedule.
