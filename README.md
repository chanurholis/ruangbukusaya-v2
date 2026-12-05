# Ruang Buku Saya v2

Web platform ulasan dan pembahasan buku. Rewrite dari v1 (SvelteKit) ke Next.js + PostgreSQL.

## Tech Stack

- **Framework**: Next.js 16 (App Router, RSC, Turbopack)
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Database**: PostgreSQL (`pg`)
- **Auth**: Better Auth (email + kata sandi, lupa kata sandi, Google OAuth)
- **Editor**: Tiptap (upload gambar ke Supabase Storage)
- **Font**: Inter + Lora

## Setup

```bash
npm install
cp .env.example .env.local        # isi DATABASE_URL dan BETTER_AUTH_SECRET (openssl rand -base64 32)
createdb -U postgres ruangbukusaya
npm run db:migrate -- --seed      # semua migrasi + data contoh (5 pembaca)
npm run dev
npm run check   # cek logika validasi, statistik bacaan, slug & tipe gambar
```

### Migrasi database

Skema ada di `db/migrations/NNNN_nama.sql` (0001 = skema awal, dulu `db/schema.sql`).

- `npm run db:migrate` menerapkan file yang belum tercatat di tabel `schema_migrations`, satu transaksi per file.
- `npm run db:migrate -- --status` menampilkan status migrasi.
- `npm run db:migrate -- --seed` juga mengisi data contoh.

Di Vercel, build produksi menjalankan migrasi otomatis sebelum `next build`. Karena itu migrasi harus **aditif**
(tambah tabel/kolom, jangan hapus atau ganti nama), agar deployment lama tetap jalan sampai yang baru aktif.
File yang sudah diterapkan jangan diubah: buat file baru.

### Upload gambar (opsional)

Isi `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` (integrasi Supabase di Vercel mengisinya otomatis). Gambar
diperkecil di browser (maks. 1600 px, WebP), lalu disimpan di bucket publik `review-images`. Tanpa variabel ini,
tombol unggah disembunyikan dan gambar tetap bisa disisipkan lewat URL.

### Google OAuth (opsional)

Buat OAuth client di Google Cloud Console dengan redirect URI
`<BETTER_AUTH_URL>/api/auth/callback/google`, lalu isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET`.
Tombol Google hanya muncul bila keduanya terisi.

### Lupa kata sandi

Email reset dikirim lewat [Resend](https://resend.com) bila `RESEND_API_KEY` diisi (`EMAIL_FROM` harus dari domain
yang terverifikasi). Tanpa kunci, tautan reset dicetak di log server (`[reset password] …`).

### Produksi (Vercel + Supabase)

- Fungsi berjalan di `icn1` (Seoul, `vercel.json`), sama dengan region database Supabase.
- Migrasi berjalan otomatis saat build produksi (`VERCEL_ENV=production`), memakai `DATABASE_URL` produksi.
- CI (`.github/workflows/ci.yml`) menjalankan lint, typecheck, `npm run check`, build tanpa database, migrasi + seed
  ke PostgreSQL 16 sementara, lalu build dengan database, di setiap PR.

### Tema & offline

- Mode gelap: pilih Terang / Gelap / Sistem di footer, ikon bulan di navbar desktop, atau Pengaturan akun.
  Default terang; pilihan disimpan di perangkat.
- Service worker (`public/sw.js`, hanya produksi) menyimpan halaman publik yang pernah dibuka beserta asetnya,
  jadi ulasan tetap bisa dibaca offline. Halaman yang belum tersimpan menampilkan `/offline`.

## Halaman

| Route | Deskripsi |
|-------|-----------|
| `/` | Beranda: sorotan, terbaru, kategori, sedang dibaca pembaca |
| `/reviews`, `/reviews/page/[n]` | Arsip ulasan (ISR) dengan paginasi |
| `/categories/[slug]` | Ulasan per kategori (+ `/page/[n]`) |
| `/search?q=` | Pencarian ulasan (noindex) |
| `/reviews/[slug]` | Detail ulasan, rating, tautan ke halaman buku, "Baca juga" |
| `/books`, `/books/[slug]` | Daftar buku yang diulas; halaman buku dengan rata-rata rating & semua ulasannya |
| `/editor`, `/editor/[id]` | Tulis / edit / hapus ulasan (wajib masuk); draf tersimpan di server; `?judul=&penulis=` mengisi data buku |
| `/reading` | Jurnal bacaan: rak buku, catatan per sesi, streak, heatmap |
| `/account`, `/account/reviews` | Profil pribadi (avatar emoji, status) & daftar ulasan saya |
| `/account/settings` | Nama, privasi jurnal, tema, kata sandi, hapus akun |
| `/author/[username]` | Profil publik pembaca |
| `/login`, `/register` | Masuk / daftar |
| `/forgot-password`, `/reset-password` | Atur ulang kata sandi |
| `/feed.xml`, `/sitemap.xml` | RSS 30 ulasan terbaru, sitemap (ulasan, buku, kategori, penulis) |
| `/offline` | Halaman cadangan service worker saat offline |

URL lama `/reviews?q=`, `?category=` dan `?page=` dialihkan permanen (308) oleh `src/proxy.ts`.
