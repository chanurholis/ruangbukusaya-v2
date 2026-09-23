# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Ruang Buku Saya v2 is an Indonesian-language book review site. It is a rewrite of a SvelteKit v1 in Next.js (App Router, RSC), PostgreSQL (`pg`), Better Auth, Tailwind v4 and shadcn/ui. All user-facing copy, error messages and API responses are in Bahasa Indonesia; keep new copy in Indonesian.

`package.json` is the source of truth for versions (Next 15.5, React 19). The app uses Inter (`--font-sans`) for UI and headings; `font-heading` maps to Inter too. Lora (`--font-serif`) is for review body text.

## Commands

```bash
npm run dev          # dev server
npm run build        # production build (also the main type/route check)
npm run lint         # eslint (next/core-web-vitals + next/typescript)
npx tsc --noEmit     # typecheck only
npm run check        # assert-based check of pure logic (validation, reading stats); Node runs the .ts directly
npx shadcn add <c>   # add a shadcn component into src/components/ui (style: base-nova, built on @base-ui/react)
```

The project has no test framework; `scripts/check.mjs` is the one runnable check.

The dev server for this project runs on **port 3000**, and the user usually already has it running. Check `lsof -iTCP:3000 -sTCP:LISTEN` before starting one. Never start a second `next dev`: it moves to 3001 and shares `.next`, which breaks both servers (404s on `/_next/static`).

### Visual checks (playwright-cli)

Only run playwright-cli when the user explicitly asks for a visual check. `@playwright/cli` is a devDependency, and its agent skill is in `.claude/skills/playwright-cli/`. The config is `.playwright/cli.config.json`. Playwright's bundled Chromium doesn't support macOS 13, so the config points `executablePath` at Brave. The viewport is 393×852 @3x (iPhone), to match the mobile-first redesign mockup `mockup-mobile-first.jpeg`.

```bash
npx playwright-cli open http://localhost:3000/reviews/<slug>
npx playwright-cli screenshot --filename=.playwright-cli/<name>.png   # output dir is gitignored
npx playwright-cli close
```

Env vars live in `.env.local` (copy it from `.env.example`): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, optional `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_SITE_URL`.

Development uses a local PostgreSQL (`postgres://postgres@localhost:5432/ruangbukusaya`), not Supabase. Inspect data with `psql`.

## Architecture

**Data layer.** Plain PostgreSQL through a `pg` Pool (`src/lib/db.ts`, which also makes `date` columns come back as `"YYYY-MM-DD"` strings). The schema lives in `db/schema.sql`: Better Auth tables (`user`, `session`, `account`, `verification`; `user` has extra `status`/`avatar` columns exposed via `additionalFields`), `reviews`, the reading tracker (`readings` = a book on a user's shelf, `reading_logs` = one reading session with optional page and note). It is idempotent; apply it with `psql "$DATABASE_URL" -f db/schema.sql` (no migration tooling). Sample data (5 readers with reviews, shelves and reading logs) is in `db/seed.sql`; run it after the schema. The TS mirror of `reviews` is `src/types/review.ts`. When you add a column, update both files and the insert in `src/app/api/reviews/route.ts`.

**Graceful no-DB mode.** `src/lib/db.ts` exports `db` as `null` when `DATABASE_URL` is missing, so `next build` works without a database. Every data access must guard `if (!db)` and fall back: return `[]`/`null` in pages and the sitemap, and `503` in the API. Follow this pattern in new code.

**Reads** happen directly in async server components with raw SQL (`db.query<Review>(...)`). Each page has its own local `getReviews()`/`getReview()` and uses ISR with `export const revalidate = 60`. Reviews are ordered by `date`, which is a **text** column (`"YYYY-MM-DD HH:mm"`, Jakarta time), not `created_at`. Format it with `formatDate()` from `@/lib/utils`. List pages render `ReviewItem`, and the detail page uses `Rating`; both come from `src/components/review-item.tsx`.

**Auth.** Better Auth (`src/lib/auth.ts` server, `src/lib/auth-client.ts` browser; handler at `api/auth/[...all]`). Email + password, forgot/reset password, and Google OAuth (enabled only when the Google env vars are set). `getUser()` returns the session user in server code. Reset emails are not sent yet; the link is logged to the server console. Auth pages live in the `(auth)` route group and render client forms from `src/components/auth-forms.tsx`; map Better Auth error codes to Indonesian in `authError()`.

**Writes.** Reviews: `POST /api/reviews` (create) and `PATCH /api/reviews/[id]` (owner only; slug and date never change). Both require a session and go through `parseReview()` in `src/lib/reviews.ts`, which sanitizes `content` with `sanitize-html` and validates. The server sets `author`/`user_id`, `slug` and `date`. `/editor` (new) and `/editor/[id]` (edit) share `editor-form.tsx`, which uses the Tiptap `RichEditor` and autosaves new drafts to `localStorage`. Reading tracker and profile writes are server actions (`src/app/reading/actions.ts`, `src/app/account/actions.ts`) returning `ActionResult` (`{ok, message}` or `{ok:false, errors}`), always scoped `where ... and user_id = $n`.

**Validation & feedback.** Forms use `noValidate`; never rely on native HTML validation. Rules live once in `src/lib/validation.ts` and run on both client (`useForm` hook in `src/hooks/use-form.ts`, errors shown with `FieldError`) and server. Success/failure feedback is a `sonner` toast (`<Toaster>` in `layout.tsx`). Choice inputs are searchable: `SearchSelect` (Base UI Combobox) replaces `<select>`, `SuggestInput` (Base UI Autocomplete) is free text with suggestions (`src/components/search-select.tsx`).

**Pages.** `/` is a highlights page (featured review, latest, categories, what readers are reading as anonymous aggregates). `/reviews` is the full archive with `?q=` search and `?category=` filter (dynamic). `/reading` is the private reading journal. `/account` is the private profile (edit avatar/status), `/account/reviews` lists the user's reviews with Edit. `/author/[username]` is the public profile (reviews, currently reading, status, streak badge, heatmap; ISR). Review detail links the author to their public profile. Streak/heatmap math is pure in `src/lib/reading-stats.ts`.

**Content is stored as HTML** and rendered with `dangerouslySetInnerHTML` inside `.prose` on `reviews/[slug]`. `.prose` is a hand-written set of styles in `globals.css`, not the Tailwind typography plugin.

**SEO.** Site-wide metadata constants live in `src/lib/constants.ts`. Root metadata is in `layout.tsx`, and per-review `generateMetadata` is in `reviews/[slug]/page.tsx`. `sitemap.ts` pulls slugs from the database. `robots.ts` disallows `/editor`, `/api/` and the auth pages. Google Analytics is loaded via `@next/third-parties` only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set.

**Styling.** The design is a light, mobile-first reading layout modeled on `mockup-mobile-first.jpeg` (Substack-style article page):
- Content column: `max-w-2xl px-4`.
- Primary buttons: floating round `btn-circle` (back/share) and `btn-pill`.
- Labels: small uppercase `kicker`.
- Navigation: a floating bottom `TabBar` (`src/components/tab-bar.tsx`). The layout footer carries `pb-32` so content clears it.

Theme tokens are CSS variables in `src/app/globals.css`, mapped to Tailwind through `@theme inline`. The primary color is Material blue 700 (`#1976D2`). There is no `tailwind.config`. The `@utility` classes (`kicker`, `btn-circle`, `btn-pill`) and `.prose` (the hand-written article body) are also defined there. Use `cn()` from `@/lib/utils` for class merging. `next.config.ts` allows remote images from any HTTPS host, for `cover_image`.

## Conventions

- Path alias: `@/*` → `src/*`.
- Comments prefixed with `ponytail:` mark deliberate shortcuts or deferred work, such as reset links logged instead of emailed. Keep that prefix when you add similar notes.
