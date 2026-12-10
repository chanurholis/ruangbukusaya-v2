-- Sampul buku dari RBS CDN (PRD gambar). Buku dipetakan ke sampul lewat slug di manifest CDN, jadi semua
-- ulasan lama langsung bersampul tanpa mengisi URL ke baris mana pun. Kolom ini hanya untuk pilihan manual.

-- Edisi sampul yang dipilih untuk sebuah buku (slug CDN, mis. 'laskar-pelangi-alt'); null = edisi utama.
alter table books add column if not exists cover_edition text
  constraint books_cover_edition_format check (cover_edition is null or cover_edition ~ '^[a-z0-9-]+$');

-- Sampul yang dipilih penulis untuk ulasannya (URL sampul RBS CDN); null = sampul buku.
alter table reviews add column if not exists cover_image text
  constraint reviews_cover_image_https check (cover_image is null or cover_image ~ '^https://');
