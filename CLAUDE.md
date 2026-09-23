# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Ruang Buku Saya v2 is an Indonesian-language book review site. It is a rewrite of a SvelteKit v1 in Next.js (App Router, RSC), Supabase, Tailwind v4 and shadcn/ui. All user-facing copy, error messages and API responses are in Bahasa Indonesia; keep new copy in Indonesian.

`package.json` is the source of truth for versions (Next 15.5, React 19). The README says "Next.js 16" and "Plus Jakarta Sans", but that is outdated. The app uses Inter (`--font-sans`) for UI and headings; `font-heading` maps to Inter too. Lora (`--font-serif`) is for review body text.

## Commands

```bash
npm run dev          # dev server
npm run build        # production build (also the main type/route check)
npm run lint         # eslint (next/core-web-vitals + next/typescript)
npx tsc --noEmit     # typecheck only
npx shadcn add <c>   # add a shadcn component into src/components/ui (style: base-nova, built on @base-ui/react)
```

The project has no test framework.

The dev server for this project runs on **port 3000**, and the user usually already has it running. Check `lsof -iTCP:3000 -sTCP:LISTEN` before starting one. Never start a second `next dev`: it moves to 3001 and shares `.next`, which breaks both servers (404s on `/_next/static`).

### Visual checks (playwright-cli)

`@playwright/cli` is a devDependency, and its agent skill is in `.claude/skills/playwright-cli/`. The config is `.playwright/cli.config.json`. Playwright's bundled Chromium doesn't support macOS 13, so the config points `executablePath` at Brave. The viewport is 393×852 @3x (iPhone), to match the mobile-first redesign mockup `mockup-mobile-first.jpeg`.

```bash
npx playwright-cli open http://localhost:3000/reviews/<slug>
npx playwright-cli screenshot --filename=.playwright-cli/<name>.png   # output dir is gitignored
npx playwright-cli close
```

Env vars live in `.env.local` (copy it from `.env.example`): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_SITE_URL`.

## Architecture

**Data layer.** There is a single Supabase table, `reviews`. Its schema, RLS policies and v1 seed data are in `supabase/migration.sql`, which is run by hand in the Supabase SQL Editor (no migration tooling). The TS mirror of the table is `src/types/review.ts`. When you add a column, update both files and the insert whitelist in `src/app/api/reviews/route.ts`.

**Graceful no-Supabase mode.** `src/lib/supabase.ts` exports `supabase` as `null` when the env vars are missing or invalid, so `next build` works without credentials. Every data access must guard `if (!supabase)` and fall back: return `[]`/`null` in pages and the sitemap, and `503` in the API. Follow this pattern in new code.

**Reads** happen directly in async server components. Each page has its own local `getReviews()`/`getReview()` and uses ISR with `export const revalidate = 60`. Reviews are ordered by `date`, which is a **text** column (`"YYYY-MM-DD HH:mm"`), not `created_at`. Format it with `formatDate()` from `@/lib/utils`. List pages render `ReviewItem`, and the detail page uses `Rating`; both come from `src/components/review-item.tsx`.

**Writes** go through one route, `POST /api/reviews`, which uses the anon key. RLS currently allows public insert because auth is not implemented yet. `/editor` is an unauthenticated client component that:
- builds the slug from the title,
- converts blank-line-separated paragraphs into `<p>` HTML,
- posts JSON.

**Content is stored as HTML** and rendered with `dangerouslySetInnerHTML` inside `.prose` on `reviews/[slug]`. `.prose` is a hand-written set of styles in `globals.css`, not the Tailwind typography plugin.

**SEO.** Site-wide metadata constants live in `src/lib/constants.ts`. Root metadata is in `layout.tsx`, and per-review `generateMetadata` is in `reviews/[slug]/page.tsx`. `sitemap.ts` pulls slugs from Supabase. `robots.ts` disallows `/editor` and `/api/`. Google Analytics is loaded via `@next/third-parties` only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set.

**Styling.** The design is a light, mobile-first reading layout modeled on `mockup-mobile-first.jpeg` (Substack-style article page):
- Content column: `max-w-2xl px-4`.
- Primary buttons: floating round `btn-circle` (back/share) and `btn-pill`.
- Labels: small uppercase `kicker`.
- Navigation: a floating bottom `TabBar` (`src/components/tab-bar.tsx`). The layout footer carries `pb-32` so content clears it.

Theme tokens are CSS variables in `src/app/globals.css`, mapped to Tailwind through `@theme inline`. The primary color is Material blue 700 (`#1976D2`). There is no `tailwind.config`. The `@utility` classes (`kicker`, `btn-circle`, `btn-pill`) and `.prose` (the hand-written article body) are also defined there. Use `cn()` from `@/lib/utils` for class merging. `next.config.ts` allows remote images from any HTTPS host, for `cover_image`.

## Conventions

- Path alias: `@/*` → `src/*`.
- Comments prefixed with `ponytail:` mark deliberate shortcuts or deferred work, such as skipped RLS or the plain textarea instead of a rich-text editor. Keep that prefix when you add similar notes.
