// Data arsip ulasan: semua, per kategori, dan pencarian.
import { db } from "@/lib/db";
import { getCategories, SUMMARY_COLUMNS } from "@/lib/reviews";
import { slugify } from "@/lib/slug";
import type { ReviewSummary } from "@/types/review";

export const PAGE_SIZE = 20;
export const ARCHIVE_TITLE = "Arsip Ulasan Buku";
export const ARCHIVE_DESC = "Daftar lengkap ulasan dan resensi buku di Ruang Buku Saya.";

export type Archive = { reviews: ReviewSummary[]; total: number; pages: number; categories: string[] };

export async function getArchive({ q, category, page }: { q?: string; category?: string; page: number }): Promise<Archive> {
  if (!db) return { reviews: [], total: 0, pages: 1, categories: [] };
  const [reviews, categories] = await Promise.all([
    db.query<ReviewSummary & { total: number }>(
      `select ${SUMMARY_COLUMNS}, count(*) over ()::int as total from reviews r
        where ($1::text is null or r.title ilike $1 or r.excerpt ilike $1 or r.book_title ilike $1 or r.book_author ilike $1 or r.author ilike $1)
          and ($2::text is null or r.category = $2)
        order by r.date desc
        limit $3 offset $4`,
      [q ? `%${q.replace(/[%_\\]/g, "\\$&")}%` : null, category || null, PAGE_SIZE, (page - 1) * PAGE_SIZE]
    ),
    getCategories(),
  ]);
  const total = reviews.rows[0]?.total ?? 0;
  return { reviews: reviews.rows, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), categories };
}

/** Slug URL → nama kategori asli ("fiksi-sejarah" → "Fiksi Sejarah"), atau null. */
export async function findCategory(slug: string) {
  return (await getCategories()).find((c) => slugify(c, "lainnya") === slug) ?? null;
}

/** Segmen /page/[page]: hanya angka ≥ 2 (halaman 1 tidak bernomor). */
export function parsePage(raw: string) {
  return /^[1-9]\d{0,4}$/.test(raw) && Number(raw) >= 2 ? Number(raw) : null;
}
