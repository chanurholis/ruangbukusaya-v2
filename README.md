# Ruang Buku Saya v2

Web platform ulasan dan pembahasan buku. Rewrite dari v1 (SvelteKit) ke Next.js + Supabase.

## Tech Stack

- **Framework**: Next.js 16 (App Router, RSC)
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Database**: Supabase (PostgreSQL)
- **Font**: Plus Jakarta Sans + Newsreader
- **Deploy**: Vercel (atau platform lain)

## Setup

```bash
npm install
cp .env.example .env.local
# Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### Supabase

1. Buat project di [supabase.com](https://supabase.com)
2. Jalankan `supabase/migration.sql` di SQL Editor
3. Copy URL dan anon key ke `.env.local`

### Development

```bash
npm run dev
```

## Struktur

```
src/
├── app/
│   ├── layout.tsx              # Layout utama (navbar + footer)
│   ├── page.tsx                # Beranda (featured + grid)
│   ├── reviews/
│   │   ├── page.tsx            # Arsip semua ulasan
│   │   └── [slug]/page.tsx     # Detail ulasan
│   ├── editor/page.tsx         # Form tulis ulasan baru
│   └── api/reviews/route.ts    # POST endpoint → Supabase
├── components/ui/              # shadcn components
├── lib/
│   ├── supabase.ts             # Supabase client
│   └── utils.ts                # cn() helper
└── types/review.ts             # Review type
```

## Halaman

| Route | Deskripsi |
|-------|-----------|
| `/` | Beranda — featured article + latest + grid semua ulasan |
| `/reviews` | Arsip ulasan buku |
| `/reviews/[slug]` | Detail ulasan lengkap |
| `/editor` | Form tulis ulasan baru |
