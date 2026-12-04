# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Ruang Buku Saya v2 is an Indonesian-language book review site. It is a rewrite of a SvelteKit v1 in Next.js (App Router, RSC), PostgreSQL (`pg`), Better Auth, Tailwind v4 and shadcn/ui. All user-facing copy, error messages and API responses are in Bahasa Indonesia; keep new copy in Indonesian.

`package.json` is the source of truth for versions (Next 15.5, React 19). The app uses Inter (`--font-sans`) for UI and headings; `font-heading` maps to Inter too. Lora (`--font-serif`) is for review body text.

## Commands

```bash
npm run dev          # dev server
npm run build        # production build (also the main type/route check)
npm run lint         # eslint (next/core-web-vitals + next/typescript; .next/ is ignored)
npx tsc --noEmit     # typecheck only
npm run check        # assert-based check of pure logic (validation, reading stats); Node runs the .ts directly
npx shadcn add <c>   # add a shadcn component into src/components/ui (style: base-nova, built on @base-ui/react)
```

The project has no test framework; `scripts/check.mjs` is the one runnable check. It imports `src/lib/*.ts` directly, so those files can't use the `@/` alias. CI (`.github/workflows/ci.yml`) runs lint, tsc, check and build on PRs and on `main`.

The dev server for this project runs on **port 3000**, and the user usually already has it running. Check `lsof -iTCP:3000 -sTCP:LISTEN` before starting one. Never start a second `next dev`: it moves to 3001 and shares `.next`, which breaks both servers (404s on `/_next/static`).

### Visual checks (playwright-cli)

Only run playwright-cli when the user explicitly asks for a visual check. `@playwright/cli` is a devDependency, and its agent skill is in `.claude/skills/playwright-cli/`. The config is `.playwright/cli.config.json`. Playwright's bundled Chromium doesn't support macOS 13, so the config points `executablePath` at Brave. The viewport is 393×852 @3x (iPhone), to match the mobile-first redesign mockup `mockup-mobile-first.jpeg`.

```bash
npx playwright-cli open http://localhost:3000/reviews/<slug>
npx playwright-cli screenshot --filename=.playwright-cli/<name>.png   # output dir is gitignored
npx playwright-cli close
```

Env vars live in `.env.local` (copy it from `.env.example`): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, optional `DATABASE_POOL_MAX`, `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY`/`EMAIL_FROM`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_SITE_URL` (production: `https://ruangbukusaya.blog`).

Production is Vercel (functions pinned to `icn1` in `vercel.json`, next to the Supabase database in Seoul) with Supabase Postgres.

Development uses a local PostgreSQL (`postgres://postgres@localhost:5432/ruangbukusaya`), not Supabase. Inspect data with `psql`.

## Architecture

**Data layer.** Plain PostgreSQL through a `pg` Pool (`src/lib/db.ts`: small pool registered with `attachDatabasePool` from `@vercel/functions`; it also makes `date` columns come back as `"YYYY-MM-DD"` strings). The schema lives in `db/schema.sql`: Better Auth tables (`user`, `session`, `account`, `verification`; `user` has extra `status`/`avatar` columns exposed via `additionalFields`, plus `journal_public`), `reviews` (with `rating` and `updated_at`), the reading tracker (`readings` = a book on a user's shelf, `reading_logs` = one reading session with optional page and note). It is idempotent; apply it with `psql "$DATABASE_URL" -f db/schema.sql` (no migration tooling). Schema changes must be applied to the production database before the code that uses them is deployed. Sample data (5 readers with reviews, shelves and reading logs) is in `db/seed.sql`; run it after the schema. The TS mirror of `reviews` is `src/types/review.ts`. When you add a column, update both files and the insert in `src/app/api/reviews/route.ts`.

**Graceful no-DB mode.** `src/lib/db.ts` exports `db` as `null` when `DATABASE_URL` is missing, so `next build` works without a database. Every data access must guard `if (!db)` and fall back: return `[]`/`null` in pages and the sitemap, and `503` in the API. Follow this pattern in new code.

**Reads** happen directly in async server components with raw SQL (`db.query<Review>(...)`). List queries select `SUMMARY_COLUMNS` from `src/lib/reviews.ts` (everything except `content`) and are typed `ReviewSummary`. Shared reads live in `src/lib/reviews.ts` (`getReview` is wrapped in React `cache()` so the page, its metadata and its OG image share one query; also `getRelatedReviews`, `getCategories`, `getUserReviews`). Pages use ISR with `export const revalidate = 60`. Dynamic routes (`reviews/[slug]`, `author/[username]`, the review OG image) also need `generateStaticParams() { return [] }`; without it the route is dynamic and `revalidate` is ignored. Reviews are ordered by `date`, which is a **text** column (`"YYYY-MM-DD HH:mm"`, Jakarta time), not `created_at`. Format it with `formatDate()` from `@/lib/utils`, and use `jakartaIso()` for `<time dateTime>`, JSON-LD and feeds. List pages render `ReviewItem`, and the detail page uses `Rating`; both come from `src/components/review-item.tsx`.

**Auth.** Better Auth (`src/lib/auth.ts` server, `src/lib/auth-client.ts` browser; handler at `api/auth/[...all]`). Email + password, forgot/reset password, and Google OAuth (enabled only when the Google env vars are set). `getUser()` returns the session user in server code. Reset emails go through Resend (`src/lib/email.ts`, sent with `waitUntil` so the request doesn't wait); without `RESEND_API_KEY` the link is logged to the server console. `deleteUser` is enabled: `beforeDelete` removes the user's reviews (FK is `on delete set null`) and revalidates their pages. Auth pages live in the `(auth)` route group and render client forms from `src/components/auth-forms.tsx`; map Better Auth error codes to Indonesian in `authError()`.

**Writes.** Reviews: `POST /api/reviews` (create; max 5 per user per hour), `PATCH /api/reviews/[id]` (owner only; slug and date never change, sets `updated_at`) and `DELETE /api/reviews/[id]` (owner only). Every review write calls `revalidateReviews(slug)` from `src/lib/revalidate.ts`, which refreshes the home, archive, author pages, sitemap and feed. Both require a session and go through `parseReview()` in `src/lib/reviews.ts`, which sanitizes `content` with `sanitize-html` (images https only; user links get `rel="ugc nofollow"`) and validates. The server sets `author`/`user_id`, `slug` and `date`. `/editor` (new) and `/editor/[id]` (edit) share `editor-form.tsx`, which uses the Tiptap `RichEditor` (link/image via `UrlDialog`, never `prompt()`) and autosaves new drafts to `localStorage` under `rbs:draft:<userId>`. `/editor?judul=&penulis=` prefills the book; the reading journal links there when a book is finished. Reading tracker and profile writes are server actions (`src/app/reading/actions.ts`, `src/app/account/actions.ts`) returning `ActionResult` (`{ok, message}` or `{ok:false, errors}`), always scoped `where ... and user_id = $n`.

**Validation & feedback.** Forms use `noValidate`; never rely on native HTML validation. Rules live once in `src/lib/validation.ts` and run on both client (`useForm` hook in `src/hooks/use-form.ts`, errors shown with `FieldError`) and server. Success/failure feedback is a `sonner` toast (`<Toaster>` in `layout.tsx`); destructive actions confirm with `ConfirmDialog` (`src/components/confirm-dialog.tsx`). Never use `alert`/`confirm`/`prompt`. Choice inputs are searchable: `SearchSelect` (Base UI Combobox) replaces `<select>`, `SuggestInput` (Base UI Autocomplete) is free text with suggestions (`src/components/search-select.tsx`).

**Pages.** `/` is a highlights page (featured review, latest, categories, what readers are reading as anonymous aggregates). `/reviews` is the full archive with `?q=` search and `?category=` filter (dynamic). `/reading` is the private reading journal. `/account` is the private profile (edit avatar/status), `/account/reviews` lists the user's reviews with Edit/Delete, `/account/settings` changes name (also rewrites `reviews.author`), journal visibility, password and deletes the account. `/author/[username]` is the public profile (reviews, currently reading, status, streak badge, heatmap; ISR). When `journal_public` is false, the profile and the home page's reading aggregate leave that user's journal out. Review detail links the author to their public profile. Streak/heatmap math is pure in `src/lib/reading-stats.ts`.

**Content is stored as HTML** and rendered with `dangerouslySetInnerHTML` inside `.prose` on `reviews/[slug]`. `.prose` is a hand-written set of styles in `globals.css`, not the Tailwind typography plugin.

**SEO.** Site-wide metadata constants live in `src/lib/constants.ts`. Root metadata is in `layout.tsx`; it sets no canonical or `og:url`, because every page inherits them, so each indexable page sets its own `alternates.canonical`. A page's `openGraph` replaces the layout's wholesale: spread `OG_BASE`, and add `images: [OG_IMAGE]` only on pages without their own `opengraph-image` file (metadata images beat the file). Share images, icons and the manifest are generated (`opengraph-image.tsx`, `reviews/[slug]/opengraph-image.tsx`, `icon.tsx`, `apple-icon.tsx`, `manifest.ts`, shared parts in `src/lib/og.tsx`). Satori needs WOFF/TTF, so the Inter files are in `src/assets/fonts` and traced via `outputFileTracingIncludes` in `next.config.ts`. JSON-LD is rendered with `<JsonLd>` and built in `src/lib/seo.ts` (`Review` of a `Book`, `BreadcrumbList`, `WebSite`, `ProfilePage`). `sitemap.ts` (reviews, categories, authors with reviews) and `feed.xml/route.ts` (RSS) revalidate hourly. Search results and empty profiles are `noindex`. `robots.ts` disallows `/editor`, `/api/` and the auth pages. Google Analytics is loaded via `@next/third-parties` only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set.

Do not add `loading.tsx` above pages that call `notFound()` or `redirect()`: its Suspense boundary flushes a 200 before they run (soft 404s, redirects without a 307). Navigation feedback is the client `NavProgress` in the layout instead.

**Styling.** The design is a light, mobile-first reading layout modeled on `mockup-mobile-first.jpeg` (Substack-style article page):
- Content column: `max-w-2xl px-4`.
- Primary buttons: floating round `btn-circle` (back/share) and `btn-pill`.
- Labels: small uppercase `kicker`.
- Navigation: a floating bottom `TabBar` (`src/components/tab-bar.tsx`). The layout footer carries `pb-32` so content clears it.

Theme tokens are CSS variables in `src/app/globals.css`, mapped to Tailwind through `@theme inline`. The primary color is Material blue 700 (`#1976D2`). There is no `tailwind.config`. The `@utility` classes (`kicker`, `btn-circle`, `btn-pill`) and `.prose` (the hand-written article body) are also defined there. Use `cn()` from `@/lib/utils` for class merging. `next.config.ts` allows remote images from any HTTPS host, for `cover_image`.

## Conventions

- Path alias: `@/*` → `src/*`.
- Comments prefixed with `ponytail:` mark deliberate shortcuts or deferred work, such as reset links logged instead of emailed. Keep that prefix when you add similar notes.
