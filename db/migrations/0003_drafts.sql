-- Draf ulasan baru, satu per pengguna, disinkronkan dari editor agar bisa dilanjutkan di perangkat lain.
-- Perubahan pada ulasan yang sudah terbit tidak disimpan sebagai draf.
create table if not exists drafts (
  user_id text primary key references "user" ("id") on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table drafts enable row level security;
