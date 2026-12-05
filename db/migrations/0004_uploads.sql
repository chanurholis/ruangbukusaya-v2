-- Gambar yang diunggah pengguna (disimpan di Supabase Storage, bucket publik review-images).
-- Tabel ini untuk batas unggah per jam dan jejak pemilik file.
create table if not exists uploads (
  id uuid default gen_random_uuid() primary key,
  user_id text references "user" ("id") on delete set null,
  path text unique not null,
  size int not null,
  content_type text not null,
  created_at timestamptz default now()
);
create index if not exists uploads_user_created_idx on uploads (user_id, created_at desc);
alter table uploads enable row level security;

-- Bucket hanya ada di Supabase; di Postgres lokal blok ini dilewati. Tidak fatal bila peran migrasi tak punya
-- izin ke skema storage: src/lib/storage.ts membuat bucket lewat API saat unggahan pertama.
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'buckets') then
    begin
      execute $sql$
        insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
        values ('review-images', 'review-images', true, 4194304, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
        on conflict (id) do nothing
      $sql$;
    exception when others then
      raise notice 'bucket review-images dilewati: %', sqlerrm;
    end;
  end if;
end $$;
