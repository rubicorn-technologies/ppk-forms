# పల్లె నాటు కోడి · Palle Natu Kodi

A bilingual (Telugu default + English) native poultry catalogue and a single-admin ERP for **Bhimavaram** and **Tamil Nadu (Salem)** collections — male birds, female birds, breeder pairs, eggs, chicks and KG sale.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, Radix primitives, Zod, sharp and local Fontsource fonts. No external database, no online payments, no customer accounts.

## Quick start

```bash
npm install
# .env.local is already present for local development — see "Environment" below
npm run dev
```

- Website: http://localhost:3000 (redirects to `/te`; switch to English with the TE/EN toggle)
- Admin ERP: http://localhost:3000/admin/login
- Local development password: `PalleNatu@2026` (stored only as a bcrypt hash in `.env.local`)

```bash
npm run test     # Vitest unit tests (43 tests)
npm run lint     # ESLint
npm run build    # Production build
npm run smoke    # End-to-end smoke test against a running server
npm run assets   # Regenerate the local SVG illustrations and OG cover
node scripts/prepare-logo.mjs   # Rebuild logo assets from public/logo.png
```

## Environment

Copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
| --- | --- |
| `STORAGE_DRIVER` | `local` (default, JSON files in `data/`) or `github` (GitHub Contents API) |
| `ADMIN_PASSWORD_HASH` | bcrypt hash of the super-admin password. Generate with `node scripts/hash-password.mjs "your-strong-password"` and paste the printed line as-is (it escapes `$` as `\$`, which Next.js needs so it does not expand the hash as variables) |
| `SESSION_SECRET` | 32+ random characters used to sign the HMAC session cookie |
| `NEXT_PUBLIC_SITE_URL` | Public site URL used for metadata / canonical links |
| `WHATSAPP_NUMBER` | Fallback WhatsApp number in international format, digits only |
| `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH` | Only for `STORAGE_DRIVER=github` |

Never commit `.env.local` — it is gitignored.

## What is included

### Customer website (`/[locale]`)

- **Home** — hero with one-tap variety board (male, female, breeder pairs, eggs, chicks, KG sale, both collections), collections, featured birds, eggs, chicks, KG sale teaser, trust points, WhatsApp CTA.
- **Collections** — Bhimavaram and Tamil Nadu (Salem), each with Male / Female / Breeder Pairs filters and product grids, plus an all-birds view filterable by category.
- **Birds** — detail pages with gallery, specs, parent combination (for breeder pairs), related birds and WhatsApp enquiry.
- **Eggs** — fertile and table eggs with parent bird links and per-egg / per-dozen pricing.
- **Chicks** — grouped by age bucket (1–7, 8–15, 16–30, 31–45, 45+ days).
- **KG Sale** — live and dressed chicken with a live weight × price-per-kg calculator and WhatsApp enquiry.
- **About**, **Contact** (enquiry form that opens WhatsApp with a prefilled message).
- Every enquiry is a **WhatsApp click-to-chat** link — no cart, no checkout, no customer login.
- Telugu is the default locale; the TE/EN switch preserves the current page and remembers the choice in a cookie + localStorage.

### Admin ERP (`/admin`)

- Single super-admin sign-in (bcrypt + HMAC-signed `HttpOnly`, `SameSite=Lax` cookie, `Secure` in production, 8-hour expiry, login throttling after 5 failed attempts, no registration).
- **Overview** dashboard with counts, per-collection breakdown, recently added items and recent activity.
- **Birds**, **Breeder Pairs**, **Eggs**, **Chicks**, **KG Sale**, **Collections**, **Categories** — create, edit, duplicate (products), delete with referential guards, publish/unpublish, feature/unfeature, preview on the website, search and filter.
- **Images** — upload (converted to WebP, max 1600px, 8 MB limit), browse the media library, copy paths, delete uploads. Inside every product form: upload, pick from library, reorder, set primary, remove.
- **Settings** — business name, tagline, description, WhatsApp number, phone, email, address, hours, social links, SEO text, default language.
- **Activity** — audit trail of every create, update, publish, upload, backup and restore (latest 500 entries).
- **Backups** — create JSON snapshots of all catalogue data and restore them.

### Design

- Palette sampled from the **Palle Pandhem Kodi Farm** emblem: Forest Green `#0E4A2B` (primary), Emerald Teal `#0E7A5F` (secondary), Rooster Orange `#E85D1F` (accent), Golden Beak `#F2A516` (highlight), Comb Red `#D92D20` (micro accent), Emblem Cream `#FBF5E6` (background) and Outline Ink `#1B1A14` (text).
- The supplied emblem is used everywhere: header badge (`public/logo-mark.webp`), hero (`public/logo-transparent.webp`), footer and admin login (`public/logo.webp`), admin sidebar, favicon/app icons (`app/icon.png`, `app/apple-icon.png`) and the Open Graph cover (`public/og-cover.png`). Run `node scripts/prepare-logo.mjs` after replacing `public/logo.png` to regenerate every logo asset.
- Fonts: Fraunces (display), Manrope (body), Noto Sans Telugu (Telugu), all self-hosted via Fontsource.
- Subtle paper / kolam patterns, fade-up reveals, hover lifts and reduced-motion support.
- The home hero surfaces every variety as one-tap quick links (male, female, breeder pairs, eggs, chicks, KG sale) plus both collections, designed mobile-first.

## Project structure

```
app/
  [locale]/            Customer website (home, collections, birds, eggs, chicks, kg-sale, about, contact)
  admin/               Admin ERP (login + protected pages)
  api/                 Route handlers: auth, public catalogue, admin CRUD, media, backups, settings, health
components/
  admin/               Admin shell, entity manager, image picker, media library, settings, backups
  catalogue/           Product cards, gallery, filters, KG calculator, contact form
  layout/ shared/ ui/  Header, footer, primitives and shared UI
data/                  Local JSON "database" (settings, collections, categories, birds, eggs, chicks, kg-sale, activity)
lib/
  api/                 Generic entity CRUD, validation errors, activity logging, revalidation
  auth/                Password hashing, HMAC sessions, throttling, origin guard
  catalogue/           Queries, cached service layer, admin overview builder
  i18n/                Locale config, formatters, dictionaries
  storage/             Storage adapter interface + local and GitHub implementations
  validation/          Zod schemas for every entity and settings
messages/              te.json and en.json dictionaries
public/images/         Local 4-colour SVG illustrations (placeholders — replace via admin)
scripts/               Asset generator, password hasher, smoke test
tests/                 Vitest unit tests
```

## Storage

### Local (default)

- Catalogue data lives in `data/*.json`. Writes are serialized through a promise queue and written atomically (temp file + rename) with a short in-memory cache invalidated on every write.
- Uploaded images are stored in `public/uploads/<folder>/` and served from `/uploads/...`.
- Backups are stored in `data/backups/`.
- `data/backups/` and `public/uploads/` are gitignored; the seed JSON files in `data/` are meant to be committed.

### GitHub (optional)

Set `STORAGE_DRIVER=github` plus `GITHUB_TOKEN` (fine-grained token with **Contents: Read & write**), `GITHUB_OWNER`, `GITHUB_REPO` and `GITHUB_BRANCH`. Data files are read/written through the Contents API with SHA conflict retries, uploads go to `public/uploads/`, and images are served from `raw.githubusercontent.com`. This lets a static host (e.g. Vercel) keep content editable without a database.

## Placeholders to replace with real business inputs

The catalogue ships with realistic **seed data** and **local SVG illustrations** so the site is fully browsable. Before going live, update in the admin:

1. **Settings** — real WhatsApp number, phone, email, address, hours, social links, SEO text.
2. **Images** — upload real photos of birds, eggs, chicks and KG listings (the SVG illustrations are placeholders).
3. **Prices, stock and descriptions** — review every seeded record.
4. **Logo** — replace `public/logo.png` with the final emblem and run `node scripts/prepare-logo.mjs` to regenerate the header mark, transparent hero logo, app icons and OG cover.
5. **Domain** — set `NEXT_PUBLIC_SITE_URL` and update metadata if needed.
6. **Admin password** — generate a new hash with `node scripts/hash-password.mjs "your-strong-password"` (paste the printed, `\$`-escaped line into `.env.local`) and a fresh `SESSION_SECRET` before deploying.

## Security notes

- Admin APIs verify the signed session cookie on the server for every request; state-changing requests also check the request origin.
- Passwords are never stored in plain text — only the bcrypt hash lives in the environment.
- Login attempts are throttled per IP (5 failures → 15-minute lock).
- Uploaded images are validated by MIME type and size and re-encoded through sharp.
- The admin area is excluded from search engines (`robots: noindex`).
- `/api/health` exposes only service name, storage mode and time.
