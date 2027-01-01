# Palle Pandhem Kodi — Build Plan (v1.0)

> Native Poultry Catalogue & Management ERP
> Local-first implementation of the 31 December 2026 requirements document.

## 1. Product direction

**Brand:** Palle Pandhem Kodi (fixed name, not translated)
**Positioning:** Authentic native poultry from Bhimavaram and Tamil Nadu (Salem) — traditional farming, honest weights, verified breeding.
**Default language:** Telugu (`te`). English (`en`) is one tap away.
**Visual direction:** Minimal, warm, natural South Indian. Block-print / Kalamkari-inspired line art, kolam dot grids, generous warm-white space, deep farm green, harvest gold, earth black. No stock-photo gloss, no visual clutter.

### Colour system — exactly four colours
| Token | Hex | Role |
| --- | --- | --- |
| Farm Green | `#2F5D3A` | Primary actions, brand, availability |
| Harvest Gold | `#C9963E` | Accents, highlights, premium details |
| Warm White | `#FAF6EC` | Page and card surfaces |
| Earth Black | `#231F1A` | Text, borders, dark panels |

Only tints/opacity of these four colours are used. No additional hues.

### Typography
- Telugu: **Noto Sans Telugu** (variable, bundled locally via Fontsource).
- Latin display: **Fraunces** (variable, bundled locally).
- Latin UI/body: **Manrope** (variable, bundled locally).
- No runtime Google Fonts requests.

### Motion
- Page-enter fade/slide via `template.tsx`.
- Scroll-reveal via a small IntersectionObserver `Reveal` component.
- Hero illustration float, sun-ring slow rotation, grain drift.
- Card hover lift + image zoom, button press, underline nav transitions.
- Animated number counters on the dashboard and KG calculator.
- Mobile menu slide/fade, modal scale/fade, toast slide-in.
- Respect `prefers-reduced-motion`.

## 2. Architecture

```
app/
  layout.tsx                     root fonts + metadata
  page.tsx                       redirects to saved locale, default /te
  [locale]/
    layout.tsx                   Header + Footer + LocaleSync
    template.tsx                 page transition
    page.tsx                     Home
    collections/page.tsx         Both collections
    collections/[collection]/page.tsx   Collection + category tabs
    birds/[id]/page.tsx          Bird detail
    eggs/page.tsx, eggs/[id]/page.tsx
    chicks/page.tsx, chicks/[id]/page.tsx
    kg-sale/page.tsx
    about/page.tsx, contact/page.tsx
  admin/
    login/page.tsx
    (protected)/layout.tsx       server-side session guard + AdminShell
    (protected)/dashboard/page.tsx
    (protected)/birds/page.tsx
    (protected)/breeders/page.tsx
    (protected)/eggs/page.tsx
    (protected)/chicks/page.tsx
    (protected)/kg-sale/page.tsx
    (protected)/collections/page.tsx
    (protected)/categories/page.tsx
    (protected)/media/page.tsx
    (protected)/settings/page.tsx
    (protected)/activity/page.tsx
    (protected)/backups/page.tsx
  api/
    auth/login, logout, session
    catalogue/birds, birds/[id], eggs, eggs/[id], chicks, chicks/[id], kg-sale, collections, settings
    admin/overview, birds, birds/[id], eggs, eggs/[id], chicks, chicks/[id], kg-sale, kg-sale/[id],
          collections, collections/[id], categories, categories/[id], breeders, settings, media, activity, backups, backups/[id]/restore
components/
  layout/     Header, Footer, MobileNav, LanguageSwitch, WhatsAppFab
  catalogue/  ProductCard, BirdCard, EggCard, ChickCard, KgCard, KgCalculator, Gallery, FilterTabs, ParentCombination, Reveal, Counter, SectionHeading, EmptyState
  admin/      AdminShell, StatCard, DataTable, EntityManager, ImageManager, forms, ConfirmDialog, Toast
  shared/     Logo, Button, Badge, Card, Input, Select, Textarea, Switch, Dialog, Tabs, Skeleton
lib/
  storage/    types, local adapter, github adapter, index (driver switch)
  auth/       password, session, guard, throttle
  validation/ zod schemas
  catalogue/  query/filter helpers, age buckets, pricing
  whatsapp/   localized message + URL builder
  i18n/       dictionaries, locale helpers, formatters
  cache/      in-memory TTL cache + invalidation
  github/     Contents API client with SHA conflict retry
data/
  settings.json, collections.json, categories.json, birds.json, eggs.json, chicks.json, kg-sale.json, activity.json
  backups/      local snapshots (created by admin)
public/
  images/       seed illustrations (SVG, local)
  uploads/      admin-uploaded WebP images (local)
messages/en.json, messages/te.json
types/index.ts
tests/          vitest unit tests
scripts/        smoke-test.mjs, seed-assets.mjs
```

### Storage strategy
- **Local mode (default for this build):** JSON files in `data/`, images in `public/uploads/`. Writes are serialized through an in-process queue and written atomically (temp file + rename). A small TTL cache is invalidated on every write. This keeps the app fully runnable with zero external services.
- **GitHub mode (production switch):** `STORAGE_DRIVER=github` uses the GitHub Contents API with SHA-based optimistic concurrency and retry, storing JSON in `data/` and images in `public/uploads/`. Credentials stay server-side. The public interface is identical.
- **Backups:** local snapshots in `data/backups/` (create + restore with confirmation). In GitHub mode, Git history is the recovery path; the same backup API can list commits.
- **Images:** uploaded via multipart, validated (JPEG/PNG/WebP, max 8 MB), compressed to WebP (max 1600 px, quality 82) with `sharp`, stored under predictable paths. Primary image, reorder, replace and delete are supported.

### Data model
- `Bird`: id, name{en,te}, description{en,te}, collectionId, category (male|female|breeder), age{value,unit}, weightKg, price, currency, gender, images[], availability, published, featured, quantity, stockUpdatedAt, maleBirdId?, femaleBirdId?, createdAt, updatedAt.
- `Egg`: id, name{en,te}, description{en,te}, images[], motherBirdId, fatherBirdId, eggType (fertile|table), price, priceUnit (egg|dozen|tray), quantity, availability, published, featured, stockUpdatedAt, createdAt, updatedAt.
- `Chick`: id, name{en,te}, description{en,te}, collectionId, ageDays, gender, price, priceUnit, quantity, vaccination{en,te}, motherBirdId?, fatherBirdId?, images[], availability, published, featured, stockUpdatedAt, createdAt, updatedAt.
- `KgSale`: id, name{en,te}, description{en,te}, collectionId, saleType (live|dressed), pricePerKg, minimumWeightKg, images[], availability, published, featured, stockUpdatedAt, createdAt, updatedAt.
- `Collection`: id, name{en,te}, region{en,te}, description{en,te}, image, order, published.
- `Category`: id, slug, name{en,te}, description{en,te}, order, published.
- `Settings`: businessName{en,te}, tagline{en,te}, description{en,te}, whatsappNumber, phone, email, address{en,te}, hours{en,te}, social{}, defaultLocale, seoTitle{en,te}, seoDescription{en,te}.
- `Activity`: id, at, actor, action, entity, entityId, summary.

### Auth & security
- Single super admin. Google OAuth only: ID token verified against Google JWKS, email must be in `ADMIN_EMAILS`.
- Signed HMAC-SHA256 session token in an `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookie; 8-hour expiry; server-side verification on every admin page and API.
- Login throttling: 5 failed attempts per IP per 15 minutes, then 15-minute lockout.
- Same-origin check on mutating admin requests.
- No registration route. No secrets in JSON or client bundles.
- `.env.local` is git-ignored; `.env.example` documents required variables.

### WhatsApp
- Every product card and detail page builds a localized prefilled message:
  - EN: `Hello, I am interested in {name} ({id}) from Palle Pandhem Kodi. Please share availability and further details.`
  - TE: `నమస్తే, నాకు Palle Pandhem Kodi నుండి {name} ({id}) పై ఆసక్తి ఉంది. లభ్యత మరియు మరిన్ని వివరాలు తెలియజేయండి.`
- Number comes from admin settings (fallback `WHATSAPP_NUMBER` env). Click-to-chat only; no checkout or enquiry database.

## 3. Build phases

### Phase 1 — Foundation & design system
- Scaffold Next.js (App Router) + TypeScript + Tailwind CSS v4.
- Install local fonts, lucide-react, zod, sharp, Radix primitives, sonner, clsx, tailwind-merge, class-variance-authority.
- Define 4-colour tokens, typography, base animations, UI primitives.
- Create seed SVG illustrations (rooster, hen, pair, egg, chick, kg, farm scenes) in the 4-colour block-print style.
- Build root layout, locale layout, Header/Footer/MobileNav/LanguageSwitch, Logo, WhatsApp FAB.
- Build Home, Collections, Collection listing, Bird detail, Eggs, Egg detail, Chicks, Chick detail, KG Sale, About, Contact.
- Seed bilingual dictionaries and sample catalogue data.

### Phase 2 — Data layer & APIs
- Types + zod validation schemas.
- Local storage adapter with atomic serialized writes, cache, activity log, backups.
- GitHub Contents adapter + driver switch.
- Public catalogue APIs and admin CRUD APIs.
- Auth: password verify, session sign/verify, cookie helpers, throttle, guard.
- Image upload/process/serve/delete APIs.
- Connect all customer pages to the storage layer (server components), with dynamic rendering and cache invalidation on writes.

### Phase 3 — Admin ERP
- Login page + protected shell (sidebar, topbar, mobile drawer).
- Dashboard overview: sales dashboard (today / this month / pending / all-time revenue, 6-month revenue chart, top selling items, recent sales), catalogue counts, collection split, availability, recent activity, recently added/modified, quick actions.
- Sales module: record sales closed over WhatsApp/phone/in person (date, customer, item linked to catalogue, quantity, unit price, total, paid amount, payment status, payment method, notes), filter by month/status/item type, mark paid, edit, delete, CSV export.
- Birds CRUD (create, edit, duplicate, delete, publish/unpublish, feature, preview, image manager, breeder pair links).
- Breeders module: breeder pairs + parent relationships.
- Eggs CRUD with mother/father links and parent preview.
- Chicks CRUD with arbitrary age days, age filter preview, vaccination, parent links.
- KG Sale CRUD with live/dressed, rate, minimum weight.
- Collections, Categories CRUD.
- Media library: upload, preview, copy path, delete.
- Settings: business info, WhatsApp number, language default, social links.
- Activity log, Backups (create/restore with confirmation, includes sales).
- Toasts, confirm dialogs, loading/empty/error states, form validation messages.

### Phase 4 — Testing, polish, local run
- Vitest unit tests: validation, WhatsApp messages, session tokens, age buckets, KG total, formatting, storage helpers.
- API smoke test script against the running server: auth guard, login, CRUD lifecycle, publish/unpublish, image upload, settings, backup/restore, unauthorized checks.
- Browser verification: Telugu default, English switch, mobile + desktop screenshots, navigation, filters, product detail, WhatsApp href, admin login, create/edit/unpublish, image upload, logout.
- `npm run lint`, `npm run test`, `npm run build`.
- Start local dev server and leave it running for review.

## 4. Acceptance checklist (from PRD §9)
- [ ] Open Bhimavaram → correct collection listings.
- [ ] Open Salem → correct collection listings.
- [ ] Filter male/female → correct birds displayed.
- [ ] Open bird details → all product details visible.
- [ ] View egg → parent combination displayed.
- [ ] View chicks → age and price displayed.
- [ ] View KG sale → per-kg pricing + working calculator.
- [ ] Change language → correct English/Telugu content.
- [ ] Admin creates product → public catalogue updates.
- [ ] Admin changes image → new image appears.
- [ ] Admin updates price → updated price appears.
- [ ] Admin unpublishes → listing hidden publicly.
- [ ] Unauthorized API request → access denied.
- [ ] WhatsApp enquiry → correct product message generated.
- [ ] Restore old record → backup/Git history can recover content.

## 5. Assumptions & placeholders
- Business inputs still pending in the PRD (logo, WhatsApp number, real photos, real prices, production domain, repo visibility) are represented by clearly editable seed data and local SVG illustrations. The admin can replace every one of them.
- Sample prices and the WhatsApp number are illustrative placeholders, not confirmed business prices.
- Admin UI is English-only in v1; the customer website is fully Telugu + English.
- No online payments, customer accounts, cart, external database, or multi-admin access in v1.
- Local mode is the default for this build; GitHub/Vercel deployment requires setting the documented environment variables and switching `STORAGE_DRIVER=github`.
