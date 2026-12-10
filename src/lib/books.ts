// Buku: satu baris per (judul, penulis), diisi trigger database dari ulasan & rak bacaan (db/migrations/0002_books.sql).
import { cache } from "react";
import { db } from "@/lib/db";
import { SUMMARY_COLUMNS } from "@/lib/reviews";
import type { ReviewSummary } from "@/types/review";

export type Book = {
  id: string;
  slug: string;
  title: string;
  author: string | null;
  cover_edition: string | null; // edisi sampul RBS CDN pilihan (slug CDN); null = edisi utama
  review_count: number;
  rating_count: number;
  avg_rating: number | null; // 1 desimal
  last_review: string | null; // kolom `date` ulasan terbaru
  last_updated: Date | null;
};

export type BookDetail = Book & { reading_now: number; finished: number };

// Agregat ulasan per buku. Pembaca dihitung anonim dan hanya dari jurnal publik (sama seperti beranda).
const BOOK_COLUMNS = `b.id, b.slug, b.title, b.author, b.cover_edition,
  count(r.id)::int as review_count,
  count(r.rating)::int as rating_count,
  round(avg(r.rating), 1)::float as avg_rating,
  max(r.date) as last_review,
  max(coalesce(r.updated_at, r.created_at)) as last_updated`;

export const getBook = cache(async (slug: string): Promise<BookDetail | null> => {
  if (!db) return null;
  const { rows } = await db.query<BookDetail>(
    `select ${BOOK_COLUMNS},
       (select count(distinct rd.user_id) from readings rd join "user" u on u.id = rd.user_id and u.journal_public
         where rd.book_id = b.id and rd.status = 'reading')::int as reading_now,
       (select count(distinct rd.user_id) from readings rd join "user" u on u.id = rd.user_id and u.journal_public
         where rd.book_id = b.id and rd.status = 'finished')::int as finished
       from books b left join reviews r on r.book_id = b.id
      where b.slug = $1
      group by b.id`,
    [slug]
  );
  return rows[0] ?? null;
});

/** Buku yang punya ulasan, paling banyak diulas dulu. */
export async function getReviewedBooks(limit = 200): Promise<Book[]> {
  if (!db) return [];
  const { rows } = await db.query<Book>(
    `select ${BOOK_COLUMNS}
       from books b join reviews r on r.book_id = b.id
      group by b.id
      order by count(r.id) desc, max(r.date) desc
      limit $1`,
    [limit]
  );
  return rows;
}

export async function getBookReviews(bookId: string): Promise<ReviewSummary[]> {
  if (!db) return [];
  const { rows } = await db.query<ReviewSummary>(
    `select ${SUMMARY_COLUMNS} from reviews r where r.book_id = $1 order by r.date desc`,
    [bookId]
  );
  return rows;
}
