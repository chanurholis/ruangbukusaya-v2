# Ruang Buku Saya v2

Web platform ulasan dan pembahasan buku. Rewrite dari v1 (SvelteKit) ke Next.js + PostgreSQL.

## Tech Stack

- **Framework**: Next.js 15 (App Router, RSC)
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Database**: PostgreSQL (`pg`)
- **Auth**: Better Auth (email + kata sandi, lupa kata sandi, Google OAuth)
- **Editor**: Tiptap
- **Font**: Inter + Lora

## Setup

```bash
npm install
cp .env.example .env.local        # isi DATABASE_URL dan BETTER_AUTH_SECRET (openssl rand -base64 32)
createdb -U postgres ruangbukusaya
psql postgres://postgres@localhost:5432/ruangbukusaya -f db/schema.sql
npm run dev
npm run check   # cek logika validasi & statistik bacaan
```

`db/schema.sql` idempoten, aman dijalankan ulang.

### Google OAuth (opsional)

Buat OAuth client di Google Cloud Console dengan redirect URI
`<BETTER_AUTH_URL>/api/auth/callback/google`, lalu isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET`.
Tombol Google hanya muncul bila keduanya terisi.

### Lupa kata sandi

Email reset dikirim lewat [Resend](https://resend.com) bila `RESEND_API_KEY` diisi (`EMAIL_FROM` harus dari domain
yang terverifikasi). Tanpa kunci, tautan reset dicetak di log server (`[reset password] …`).

### Produksi (Vercel + Supabase)

- Fungsi berjalan di `icn1` (Seoul, `vercel.json`), sama dengan region database Supabase.
- Skema tidak punya tooling migrasi: setelah menarik perubahan skema, jalankan
  `psql "$DATABASE_URL" -f db/schema.sql` ke database produksi **sebelum** deploy.
- CI (`.github/workflows/ci.yml`) menjalankan lint, typecheck, `npm run check` dan build di setiap PR.

## Halaman

| Route | Deskripsi |
|-------|-----------|
| `/` | Beranda: sorotan, terbaru, kategori, sedang dibaca pembaca |
| `/reviews` | Arsip ulasan dengan pencarian, filter kategori & paginasi |
| `/reviews/[slug]` | Detail ulasan, rating, "Baca juga" |
| `/editor`, `/editor/[id]` | Tulis / edit / hapus ulasan (wajib masuk); `?judul=&penulis=` mengisi data buku |
| `/reading` | Jurnal bacaan: rak buku, catatan per sesi, streak, heatmap |
| `/account`, `/account/reviews` | Profil pribadi (avatar emoji, status) & daftar ulasan saya |
| `/account/settings` | Nama, privasi jurnal, kata sandi, hapus akun |
| `/author/[username]` | Profil publik pembaca |
| `/login`, `/register` | Masuk / daftar |
| `/forgot-password`, `/reset-password` | Atur ulang kata sandi |
| `/feed.xml`, `/sitemap.xml` | RSS 30 ulasan terbaru, sitemap (ulasan, kategori, penulis) |
