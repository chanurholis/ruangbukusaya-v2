export type Review = {
  id?: string;
  slug: string;
  title: string;
  date: string; // "YYYY-MM-DD HH:mm", Jakarta
  excerpt: string;
  content: string;
  author: string;
  user_id?: string | null;
  author_avatar?: string | null; // join dari tabel user
  author_username?: string | null;
  book_title?: string | null;
  book_author?: string | null;
  book_id?: string | null; // diisi trigger dari book_title/book_author
  book_slug?: string | null; // join dari tabel books
  book_cover_edition?: string | null; // books.cover_edition: edisi sampul CDN pilihan untuk buku ini
  cover_image?: string | null; // sampul CDN pilihan penulis ulasan; null = sampul buku
  rating?: number | null;
  category?: string | null;
  created_at?: Date | string;
  updated_at?: Date | string | null;
};

/** Kolom untuk daftar ulasan (tanpa `content` yang berat). */
export type ReviewSummary = Omit<Review, "content">;
