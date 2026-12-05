-- Skema awal Ruang Buku Saya (PostgreSQL), dulu db/schema.sql. Idempoten: aman untuk database yang sudah berjalan.
-- Jangan ubah migrasi yang sudah diterapkan; tambahkan file baru. Jalankan: npm run db:migrate

-- Tabel auth (Better Auth; dihasilkan oleh getMigrations dari better-auth/db/migration)
create table if not exists "user" ("id" text not null primary key, "name" text not null, "email" text not null unique, "emailVerified" boolean not null, "image" text, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz default CURRENT_TIMESTAMP not null);
create table if not exists "session" ("id" text not null primary key, "expiresAt" timestamptz not null, "token" text not null unique, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz not null, "ipAddress" text, "userAgent" text, "userId" text not null references "user" ("id") on delete cascade);
create table if not exists "account" ("id" text not null primary key, "accountId" text not null, "providerId" text not null, "userId" text not null references "user" ("id") on delete cascade, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz, "scope" text, "password" text, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz not null);
create table if not exists "verification" ("id" text not null primary key, "identifier" text not null, "value" text not null, "expiresAt" timestamptz not null, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz default CURRENT_TIMESTAMP not null);
create index if not exists "session_userId_idx" on "session" ("userId");
create index if not exists "account_userId_idx" on "account" ("userId");
create index if not exists "verification_identifier_idx" on "verification" ("identifier");

-- Profil publik: status singkat & avatar emoji
alter table "user" add column if not exists status text;
alter table "user" add column if not exists avatar text;
alter table "user" add column if not exists status_updated_at timestamptz;

-- Username untuk URL profil publik (/author/[username]); user baru diisi oleh hook di src/lib/auth.ts
alter table "user" add column if not exists username text unique;
update "user" u set username = s.slug || case when s.n > 1 then '-' || s.n else '' end
  from (
    select id, slug, row_number() over (partition by slug order by "createdAt") n
      from (select id, "createdAt", coalesce(nullif(trim(both '-' from regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')), ''), 'pembaca') slug
              from "user" where username is null) t
  ) s
 where u.id = s.id;
alter table "user" alter column username set not null;

create table if not exists reviews (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  title text not null,
  date text not null,
  excerpt text not null,
  content text not null,
  author text not null default 'CN',
  user_id text references "user" ("id") on delete set null,
  book_title text,
  book_author text,
  rating smallint check (rating between 1 and 5),
  category text,
  created_at timestamptz default now()
);
-- Tabel reviews dari v1 (Supabase) belum punya kolom ini
alter table reviews add column if not exists user_id text references "user" ("id") on delete set null;
-- Waktu edit terakhir (sitemap lastmod, dateModified di JSON-LD); null = belum pernah diedit
alter table reviews add column if not exists updated_at timestamptz;
create index if not exists reviews_user_idx on reviews (user_id);
create index if not exists reviews_date_idx on reviews (date desc);

-- Profil publik menampilkan jurnal bacaan (streak, heatmap, buku yang sedang dibaca) kecuali dimatikan
alter table "user" add column if not exists journal_public boolean not null default true;

-- Tracker bacaan: buku di rak pengguna + catatan tiap sesi membaca
create table if not exists readings (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references "user" ("id") on delete cascade,
  title text not null,
  author text,
  total_pages int check (total_pages > 0),
  status text not null default 'reading' check (status in ('reading', 'finished')),
  started_on date not null default current_date,
  finished_on date,
  created_at timestamptz default now()
);
create index if not exists readings_user_idx on readings (user_id);
alter table readings add column if not exists cover text;

create table if not exists reading_logs (
  id uuid default gen_random_uuid() primary key,
  reading_id uuid not null references readings (id) on delete cascade,
  user_id text not null references "user" ("id") on delete cascade,
  date date not null,
  page int check (page > 0),
  note text,
  created_at timestamptz default now()
);
create index if not exists reading_logs_user_date_idx on reading_logs (user_id, date desc);

-- Supabase membuka tabel di schema public lewat REST API (anon key). Aplikasi konek langsung
-- sebagai pemilik tabel (lolos RLS), jadi RLS tanpa policy = tertutup untuk API publik.
alter table "user" enable row level security;
alter table "session" enable row level security;
alter table "account" enable row level security;
alter table "verification" enable row level security;
alter table reviews enable row level security;
alter table readings enable row level security;
alter table reading_logs enable row level security;
-- Policy v1: siapa pun bisa insert ulasan lewat API
drop policy if exists "Public insert" on reviews;
