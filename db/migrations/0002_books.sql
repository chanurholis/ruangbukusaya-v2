-- Buku sebagai entitas sendiri: satu baris per (judul, penulis), dipakai halaman /books/[slug].
-- reviews.book_id dan readings.book_id diisi otomatis oleh trigger dari kolom judul/penulis yang sudah ada,
-- jadi kode aplikasi, seed dan SQL manual tidak perlu tahu soal tabel ini.

create table if not exists books (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  title text not null,
  author text,
  -- Kunci pencocokan: huruf kecil, spasi dirapikan. "Laut  Bercerita" = "laut bercerita"
  title_key text generated always as (lower(regexp_replace(btrim(title), '\s+', ' ', 'g'))) stored,
  author_key text generated always as (lower(regexp_replace(btrim(coalesce(author, '')), '\s+', ' ', 'g'))) stored,
  created_at timestamptz default now(),
  unique (title_key, author_key)
);
alter table books enable row level security;

alter table reviews add column if not exists book_id uuid references books (id) on delete set null;
alter table readings add column if not exists book_id uuid references books (id) on delete set null;
create index if not exists reviews_book_idx on reviews (book_id);
create index if not exists readings_book_idx on readings (book_id);

create or replace function book_slugify(t text) returns text language sql immutable as $$
  select btrim(regexp_replace(
    translate(lower(coalesce(t, '')), 'áàâäãåāéèêëēíìîïīóòôöõōúùûüūñç', 'aaaaaaaeeeeeiiiiioooooouuuuunc'),
    '[^a-z0-9]+', '-', 'g'), '-')
$$;

-- Cari atau buat buku; kembalikan id-nya. Penulis kosong mencocokkan buku berjudul sama yang sudah ada.
create or replace function book_id_for(p_title text, p_author text) returns uuid language plpgsql as $$
declare
  v_title text := nullif(regexp_replace(btrim(coalesce(p_title, '')), '\s+', ' ', 'g'), '');
  v_author text := nullif(regexp_replace(btrim(coalesce(p_author, '')), '\s+', ' ', 'g'), '');
  v_id uuid;
  v_base text;
  v_slug text;
  n int := 1;
begin
  if v_title is null then
    return null;
  end if;

  if v_author is null then
    select id into v_id from books where title_key = lower(v_title) order by created_at limit 1;
    if v_id is not null then
      return v_id;
    end if;
  end if;

  select id into v_id from books where title_key = lower(v_title) and author_key = lower(coalesce(v_author, ''));
  if v_id is not null then
    return v_id;
  end if;

  -- Slug: judul; bila sudah dipakai buku lain, judul-penulis; lalu tambah angka
  v_base := left(coalesce(nullif(book_slugify(v_title), ''), 'buku'), 80);
  v_slug := v_base;
  if exists (select 1 from books where slug = v_slug) and v_author is not null then
    v_base := left(v_base || '-' || book_slugify(v_author), 100);
    v_slug := v_base;
  end if;
  while exists (select 1 from books where slug = v_slug) loop
    n := n + 1;
    v_slug := v_base || '-' || n;
  end loop;

  insert into books (slug, title, author) values (v_slug, v_title, v_author)
  on conflict (title_key, author_key) do update set title = books.title -- balapan: ambil yang sudah ada
  returning id into v_id;
  return v_id;
end $$;

create or replace function reviews_set_book() returns trigger language plpgsql as $$
begin
  new.book_id := book_id_for(new.book_title, new.book_author);
  return new;
end $$;

create or replace function readings_set_book() returns trigger language plpgsql as $$
begin
  new.book_id := book_id_for(new.title, new.author);
  return new;
end $$;

drop trigger if exists reviews_set_book on reviews;
create trigger reviews_set_book before insert or update of book_title, book_author on reviews
  for each row execute function reviews_set_book();

drop trigger if exists readings_set_book on readings;
create trigger readings_set_book before insert or update of title, author on readings
  for each row execute function readings_set_book();

-- Isi untuk data yang sudah ada. Ulasan dulu (judul & penulisnya lebih lengkap), urut dari yang terlama
-- agar slug pertama jatuh ke buku yang paling awal diulas.
do $$
declare
  r record;
begin
  for r in select id, book_title, book_author from reviews where book_id is null order by created_at, id loop
    update reviews set book_id = book_id_for(r.book_title, r.book_author) where id = r.id;
  end loop;
  for r in select id, title, author from readings where book_id is null order by created_at, id loop
    update readings set book_id = book_id_for(r.title, r.author) where id = r.id;
  end loop;
end $$;
