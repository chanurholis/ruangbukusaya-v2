export type Review = {
  id?: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  author: string;
  user_id?: string | null;
  author_avatar?: string | null; // join dari tabel user
  author_username?: string | null;
  book_title?: string;
  book_author?: string;
  rating?: number;
  category?: string;
  cover_image?: string;
  created_at?: string;
};
