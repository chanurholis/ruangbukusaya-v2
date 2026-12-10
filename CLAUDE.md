# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Ruang Buku Saya v2 is an Indonesian-language book review site. It is a rewrite of a SvelteKit v1 in Next.js (App Router, RSC), PostgreSQL (`pg`), Better Auth, Tailwind v4 and shadcn/ui. All user-facing copy, error messages and API responses are in Bahasa Indonesia; keep new copy in Indonesian.

`package.json` is the source of truth for versions (Next 16.5 with Turbopack, React 19.2). Next 16 names middleware `proxy`: it lives in `src/proxy.ts`. The app uses Inter (`--font-sans`) for UI and headings; `font-heading` maps to Inter too. Lora (`--font-serif`) is for review body text.

## Commands

```bash
npm run dev          # dev server
npm run build        # production build (also the main type/route check)
npm run lint         # eslint flat config (eslint-config-next 16: core-web-vitals + typescript, React Compiler rules)
npx tsc --noEmit     # typecheck only
npm run check        # assert-based check of pure logic (validation, reading stats, slugify, image sniffing, CDN cover mapping); Node runs the .ts directly
npm run db:migrate   # apply pending db/migrations/*.sql (-- --status to list, -- --seed to also load db/seed.sql)
npm run covers:snapshot  # refresh data/covers-manifest.snapshot.json from the RBS CDN manifest
npx shadcn add <c>   # add a shadcn component into src/components/ui (style: base-nova, built on @base-ui/react)
```

The project has no test framework; `scripts/check.mjs` is the one runnable check. It imports `src/lib/*.ts` directly, so those files can't use the `@/` alias. CI (`.github/workflows/ci.yml`) runs on PRs and on `main`: lint, tsc, check, a build without a database, then migrations and seed against a Postgres 16 service, and a build with the database.

The dev server for this project runs on **port 3000**, and the user usually already has it running. Check `lsof -iTCP:3000 -sTCP:LISTEN` before starting one. Never start a second `next dev`: it moves to 3001 and shares `.next`, which breaks both servers (404s on `/_next/static`).

### Visual checks (playwright-cli)

Only run playwright-cli when the user explicitly asks for a visual check. `@playwright/cli` is a devDependency, and its agent skill is in `.claude/skills/playwright-cli/`. The config is `.playwright/cli.config.json`. Playwright's bundled Chromium doesn't support macOS 13, so the config points `executablePath` at Brave. The viewport is 393×852 @3x (iPhone), to match the mobile-first redesign mockup `mockup-mobile-first.jpeg`.

```bash
npx playwright-cli open http://localhost:3000/reviews/<slug>
npx playwright-cli screenshot --filename=.playwright-cli/<name>.png   # output dir is gitignored
npx playwright-cli close
```

Env vars live in `.env.local` (copy it from `.env.example`): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, optional `DATABASE_POOL_MAX`, `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY`/`EMAIL_FROM`, `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_SECRET_KEY`) for image uploads, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_SITE_URL` (production: `https://ruangbukusaya.blog`), optional `NEXT_PUBLIC_CDN_BASE` (cover CDN base; defaults to jsDelivr).

Production is Vercel (functions pinned to `icn1` in `vercel.json`, next to the Supabase database in Seoul) with Supabase Postgres.

Development uses a local PostgreSQL (`postgres://postgres@localhost:5432/ruangbukusaya`), not Supabase. Inspect data with `psql`.

## Architecture

**Data layer.** Plain PostgreSQL through a `pg` Pool (`src/lib/db.ts`: small pool registered with `attachDatabasePool` from `@vercel/functions`; it also makes `date` columns come back as `"YYYY-MM-DD"` strings). The schema lives in numbered files in `db/migrations/` (`0001_baseline.sql` is the former `db/schema.sql`). Tables:
- Better Auth: `user`, `session`, `account`, `verification`. `user` has extra `status`/`avatar` columns exposed via `additionalFields`, plus `journal_public`.
- `reviews`, with `rating`, `updated_at`, `book_id` and `cover_image` (the writer's chosen CDN cover; null = the book's cover).
- The reading tracker: `readings` (a book on a user's shelf, with `book_id`) and `reading_logs` (one reading session with optional page and note).
- `books` (with `cover_edition`: a CDN slug overriding the primary edition, set by hand), `drafts` (one server draft per user, jsonb), `uploads` (log of stored images).

`scripts/migrate.mjs` (`npm run db:migrate`) applies pending files and records them in `schema_migrations`. Each file runs in one transaction under an advisory lock, so it is safe with the Supabase pooler and concurrent builds. The production build runs it automatically: `build` is `migrate --if-production && next build`, and the migrate step only acts when `VERCEL_ENV=production`. Rules for migrations:
- They must be additive and backward-compatible: the old deployment keeps serving until the new one is live.
- Never edit an applied file; add a new one.

Sample data (5 readers with reviews, shelves and reading logs) is in `db/seed.sql` (`npm run db:migrate -- --seed`). The TS mirror of `reviews` is `src/types/review.ts`. When you add a column, add a migration and update the type and the insert in `src/app/api/reviews/route.ts`.

**Books are derived, never written by app code.** Triggers on `reviews` and `readings` (insert, or an update of the title/author columns) call `book_id_for(title, author)`. It finds or creates the `books` row by a normalized key (case- and whitespace-insensitive; a blank author matches an existing book with the same title) and sets `book_id`. Slug collisions get the author's slug appended. `src/lib/books.ts` reads them (`getBook`, `getReviewedBooks`, `getBookReviews`); reader counts there respect `journal_public`.

**Book covers come from RBS CDN** (`datellmlab/rbs-cdn`), never from rows. The CDN manifest is the source of truth: a book gets a cover when its slug (`books.slug`, else `slugify(title)`) matches a manifest `book_slug`, so a new manifest entry shows up without code or data changes. Alternate editions have slugs ending in `-alt`.
- `src/lib/cdn.ts` is pure (no imports; also used by the editor and `scripts/check.mjs`): manifest types, `buildCoverIndex`, `pickCover` (order: `reviews.cover_image` → `books.cover_edition` → primary edition), `coverSources` (jsDelivr or `NEXT_PUBLIC_CDN_BASE`, then the Vercel proxy), `coverAlt`, `coverCredit`, `searchCovers`.
- `src/lib/cover-index.ts` (server): `getCoverIndex()` fetches the manifest (jsDelivr, then raw GitHub, revalidate 3600) and falls back to the committed `data/covers-manifest.snapshot.json`; `findCover()`; `canonicalCoverImage()`, which the review API uses to keep `cover_image` only when it is a manifest cover of the reviewed book.
- Render covers with `BookCover` (`src/components/book-cover.tsx`, async server component). It renders the client `CoverImage` (next/image `unoptimized`, width/height from `trimmed_size`, tries each source, then falls back) or the typographic `CoverPlaceholder` from `reading.tsx`. Variants: `card` (`-400.webp`) for lists, `detail` (`-cover.webp`) for the book page, the `.jpg` for JSON-LD, the image sitemap and OG images (Satori can't render WebP; the JPG is a padded square, so `OgBookCover` crops it to the trimmed ratio). Pass `alt=""` when the book title is printed next to the cover; otherwise the alt is `Cover buku <Judul> karya <Penulis>`. Show `CoverCredit` (`Cover: <Sumber> — <Edisi> (<Penerbit>)`, linked to the product page) where a cover is the page's main image.
- The editor gets the manifest's covers as a prop: `CoverChoice` (sidebar) picks the review's edition, and the image dialog's "Sampul CDN" tab inserts a Tiptap `figure` node (`src/components/editor-figure.ts`: `<figure><img width height><figcaption>caption<small><a>credit</a></small></figcaption></figure>`). The sanitizer allows `figure`, `figcaption` and `small`.
- `public/sw.js` ignores cross-origin requests, so CDN images are not cached offline.

**Graceful no-DB mode.** `src/lib/db.ts` exports `db` as `null` when `DATABASE_URL` is missing, so `next build` works without a database. Every data access must guard `if (!db)` and fall back: return `[]`/`null` in pages and the sitemap, and `503` in the API. Follow this pattern in new code.

**Reads** happen directly in async server components with raw SQL (`db.query<Review>(...)`). List queries select `SUMMARY_COLUMNS` from `src/lib/reviews.ts` (everything except `content`) and are typed `ReviewSummary`. Shared reads live in `src/lib/reviews.ts` (`getReview` is wrapped in React `cache()` so the page, its metadata and its OG image share one query; also `getRelatedReviews`, `getCategories`, `getUserReviews`). Pages use ISR with `export const revalidate = 60`. Dynamic routes (`reviews/[slug]`, `reviews/page/[page]`, `categories/[slug]`, `books/[slug]`, `author/[username]`, the OG images) also need `generateStaticParams() { return [] }`; without it the route is dynamic and `revalidate` is ignored. Reading `searchParams` also makes a page dynamic, which is why archive filters and pages are path segments. Build internal links with `src/lib/urls.ts` (`reviewPath`, `bookPath`, `authorPath`, `archivePath`, `categoryPath`, `searchPath`, `writeReviewPath`); `slugify` is in `src/lib/slug.ts`. Reviews are ordered by `date`, which is a **text** column (`"YYYY-MM-DD HH:mm"`, Jakarta time), not `created_at`. Format it with `formatDate()` from `@/lib/utils`, and use `jakartaIso()` for `<time dateTime>`, JSON-LD and feeds. List pages render `ReviewItem`, and the detail page uses `Rating`; both come from `src/components/review-item.tsx`.

**Auth.** Better Auth (`src/lib/auth.ts` server, `src/lib/auth-client.ts` browser; handler at `api/auth/[...all]`). Email + password, forgot/reset password, and Google OAuth (enabled only when the Google env vars are set). `getUser()` returns the session user in server code. Reset emails go through Resend (`src/lib/email.ts`, sent with `waitUntil` so the request doesn't wait); without `RESEND_API_KEY` the link is logged to the server console. `deleteUser` is enabled: `beforeDelete` removes the user's reviews (FK is `on delete set null`) and revalidates their pages. Auth pages live in the `(auth)` route group and render client forms from `src/components/auth-forms.tsx`; map Better Auth error codes to Indonesian in `authError()`.

**Writes.** Reviews: `POST /api/reviews` (create; max 5 per user per hour), `PATCH /api/reviews/[id]` (owner only; slug and date never change, sets `updated_at`) and `DELETE /api/reviews/[id]` (owner only). Every review write calls `revalidateReviews(slug)` from `src/lib/revalidate.ts`, which refreshes the home, archive (all pages and categories), books, author pages, sitemap and feed. Both require a session and go through `parseReview()` in `src/lib/reviews.ts`, which sanitizes `content` with `sanitize-html` (images https only; user links get `rel="ugc nofollow"`) and validates. The server sets `author`/`user_id`, `slug` and `date`. `/editor` (new) and `/editor/[id]` (edit) share `editor-form.tsx`, which uses the Tiptap `RichEditor` (link/image via `UrlDialog`, never `prompt()`). The form is client-only (`editor-client.tsx`, `dynamic(..., { ssr: false })`), which keeps Tiptap out of the first load.

New drafts are saved in two places:
- on every change, to `localStorage` under `rbs:draft:<userId>`;
- debounced, to the `drafts` table via the `saveDraft` server action (`src/app/editor/actions.ts`).

The editor restores whichever is newer. `POST /api/reviews` deletes the draft.

Image upload: `POST /api/uploads` (session required, 30 per hour, ≤4 MB, type sniffed from magic bytes in `src/lib/image-type.ts`). It stores the file in the public Supabase Storage bucket `review-images` over REST (`src/lib/storage.ts`, which creates the bucket if it is missing) and logs a row in `uploads`. The browser shrinks images first (`src/lib/upload-client.ts`). Without the Supabase env vars `uploadsEnabled()` is false: the upload button is hidden and URL entry still works. `/editor?judul=&penulis=` prefills the book; the reading journal links there when a book is finished. Reading tracker and profile writes are server actions (`src/app/reading/actions.ts`, `src/app/account/actions.ts`) returning `ActionResult` (`{ok, message}` or `{ok:false, errors}`), always scoped `where ... and user_id = $n`.

**Validation & feedback.** Forms use `noValidate`; never rely on native HTML validation. Rules live once in `src/lib/validation.ts` and run on both client (`useForm` hook in `src/hooks/use-form.ts`, errors shown with `FieldError`) and server. Success/failure feedback is a `sonner` toast (`<Toaster>` in `layout.tsx`); destructive actions confirm with `ConfirmDialog` (`src/components/confirm-dialog.tsx`). Never use `alert`/`confirm`/`prompt`. Choice inputs are searchable: `SearchSelect` (Base UI Combobox) replaces `<select>`, `SuggestInput` (Base UI Autocomplete) is free text with suggestions (`src/components/search-select.tsx`).

**Pages.** `/` is a highlights page (featured review, latest, categories, what readers are reading as anonymous aggregates). Archive routes:
- `/reviews` is page 1 of the archive (ISR); further pages are at `/reviews/page/[n]`.
- `/categories/[slug]` (+ `/page/[n]`) lists one category.
- `/search?q=` is the search (dynamic, noindex).

They share `ArchiveView` (`src/components/archive-view.tsx`) and `getArchive` (`src/lib/archive.ts`). `src/proxy.ts` 308-redirects the old `/reviews?q=|category=|page=` URLs. `/books` lists reviewed books; `/books/[slug]` shows one book with its average rating and all reviews. `/offline` is the service worker's fallback. `/reading` is the private reading journal. `/account` is the private profile (edit avatar/status), `/account/reviews` lists the user's reviews with Edit/Delete, `/account/settings` changes name (also rewrites `reviews.author`), journal visibility, password and deletes the account. `/author/[username]` is the public profile (reviews, currently reading, status, streak badge, heatmap; ISR). When `journal_public` is false, the profile and the home page's reading aggregate leave that user's journal out. Review detail links the author to their public profile. Streak/heatmap math is pure in `src/lib/reading-stats.ts`.

**Content is stored as HTML** and rendered with `dangerouslySetInnerHTML` inside `.prose` on `reviews/[slug]`. `.prose` is a hand-written set of styles in `globals.css`, not the Tailwind typography plugin.

**SEO.** Site-wide metadata constants live in `src/lib/constants.ts`. Root metadata is in `layout.tsx`; it sets no canonical or `og:url`, because every page inherits them, so each indexable page sets its own `alternates.canonical`. A page's `openGraph` replaces the layout's wholesale: spread `OG_BASE`, and add `images: [OG_IMAGE]` only on pages without their own `opengraph-image` file (metadata images beat the file). Share images, icons and the manifest are generated (`opengraph-image.tsx`, `reviews/[slug]/opengraph-image.tsx`, `icon.tsx`, `apple-icon.tsx`, `manifest.ts`, shared parts in `src/lib/og.tsx`). Satori needs WOFF/TTF, so the Inter files are in `src/assets/fonts` and traced via `outputFileTracingIncludes` in `next.config.ts`. JSON-LD is rendered with `<JsonLd>` and built in `src/lib/seo.ts` (`Review` of a `Book` linked by `@id` to the book page, `Book` with `aggregateRating`, `BreadcrumbList`, `WebSite`, `ProfilePage`). `sitemap.ts` (reviews, books, categories, authors with reviews) and `feed.xml/route.ts` (RSS) revalidate hourly. Search results and empty profiles are `noindex`. `robots.ts` disallows `/editor`, `/api/`, `/search`, `/offline` and the auth pages. Google Analytics is loaded via `@next/third-parties` only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set.

Do not add `loading.tsx` above pages that call `notFound()` or `redirect()`: its Suspense boundary flushes a 200 before they run (soft 404s, redirects without a 307). Navigation feedback is the client `NavProgress` in the layout instead.

**Styling.** The design is a light, mobile-first reading layout modeled on `mockup-mobile-first.jpeg` (Substack-style article page):
- Content column: `max-w-2xl px-4`.
- Primary buttons: floating round `btn-circle` (back/share) and `btn-pill`.
- Labels: small uppercase `kicker`.
- Navigation: a floating bottom `TabBar` (`src/components/tab-bar.tsx`). The layout footer carries `pb-32` so content clears it.

Theme tokens are CSS variables in `src/app/globals.css`, mapped to Tailwind through `@theme inline`. The primary color is Material blue 700 (`#1976D2`).

**Dark mode.** Dark tokens are under `.dark` in `globals.css`.
- How it is applied: `THEME_SCRIPT` (`src/lib/theme.ts`) runs inline in the layout's `<head>` before first paint and puts `.dark` on `<html>`, which has `suppressHydrationWarning`. `setTheme`/`useTheme` (`src/hooks/use-theme.ts`) change it.
- Where the choice is stored: localStorage key `rbs:theme`, values light (default), dark or system.
- Where the toggles are: footer, settings page, and a moon button in the desktop navbar.
- How to style: use tokens (`bg-background`, `text-foreground`, `border-border`, `bg-foreground/5`) instead of white/black, and add `dark:` variants to palette colors. `--primary` turns light blue in dark mode, so white-on-blue surfaces use `--brand` (#1976D2 in both themes).

**Offline (PWA).** `public/sw.js` is registered in production only, by `SwRegister`.
- Public pages are network-first. Each page is saved together with the `/_next/static` assets its HTML references, and assets no longer referenced are dropped periodically.
- The fallback is `/offline`, which also lists the saved pages.
- It never caches `/api`, private or auth pages, RSC requests, or `private`/`no-store` responses.
- Bump `VERSION` when you change the strategy. There is no `tailwind.config`. The `@utility` classes (`kicker`, `btn-circle`, `btn-pill`) and `.prose` (the hand-written article body) are also defined there. Use `cn()` from `@/lib/utils` for class merging. `next.config.ts` allows remote images from any HTTPS host; cover images use `unoptimized` because the CDN already serves sized WebP.

## Conventions

- Path alias: `@/*` → `src/*`.
- Comments prefixed with `ponytail:` mark deliberate shortcuts or deferred work, such as reset links logged instead of emailed. Keep that prefix when you add similar notes.
- Lint enforces React Compiler rules such as `react-hooks/set-state-in-effect`. Don't set state in effects. Instead:
  - adjust state during render when a value changes (`if (x !== prev) { setPrev(x); … }`);
  - use `useSyncExternalStore` for browser state and mounted flags;
  - remount with a `key` (or a conditional child) to reset a dialog's state.
- Page modules may only export what Next allows (`metadata`, `revalidate`, …). Put shared constants in `src/lib`.
