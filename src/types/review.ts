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
  rating?: number | null;
  category?: string | null;
  created_at?: Date | string;
  updated_at?: Date | string | null;
};

/** Kolom untuk daftar ulasan (tanpa `content` yang berat). */
export type ReviewSummary = Omit<Review, "content">;
