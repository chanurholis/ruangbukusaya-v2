import { cache } from "react";
import sanitizeHtml from "sanitize-html";
import { db } from "@/lib/db";
import { validateReview, type ReviewInput } from "@/lib/validation";
import type { Review, ReviewSummary } from "@/types/review";

// Konten dirender dengan dangerouslySetInnerHTML, jadi hanya tag dari editor yang lolos.
const sanitizeOptions: sanitizeHtml.IOptions = {
  // figure/figcaption/small: gambar sampul RBS CDN dengan keterangan & kredit sumber (node "figure" di editor)
  allowedTags: ["p", "br", "h2", "h3", "strong", "em", "u", "s", "code", "blockquote", "ul", "ol", "li", "a", "img", "hr", "figure", "figcaption", "small"],
  allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "width", "height", "loading", "decoding"] },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: { img: ["https"] }, // gambar http memicu mixed content di situs https
  transformTags: {
    // Tautan dari pengguna: ugc + nofollow agar tidak mewariskan peringkat SEO
    a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "ugc nofollow noopener noreferrer" }),
    img: sanitizeHtml.simpleTransform("img", { loading: "lazy", decoding: "async" }),
  },
  // src http dibuang di atas; jangan sisakan <img> kosong, atau figure tanpa gambar
  exclusiveFilter: (frame) => (frame.tag === "img" && !frame.attribs.src) || (frame.tag === "figure" && !frame.mediaChildren.includes("img")),
};

/** Kolom untuk daftar ulasan; tanpa `content` agar query ringan. Slug & edisi sampul buku dipakai untuk sampul CDN. */
export const SUMMARY_COLUMNS = `r.id, r.slug, r.title, r.date, r.excerpt, r.author, r.user_id, r.book_title, r.book_author, r.book_id,
  r.rating, r.category, r.updated_at, r.cover_image,
  (select bk.slug from books bk where bk.id = r.book_id) as book_slug,
  (select bk.cover_edition from books bk where bk.id = r.book_id) as book_cover_edition`;

/** Batas ulasan baru per pengguna per jam (cegah spam). */
export const REVIEWS_PER_HOUR = 5;

export { slugify } from "@/lib/slug";

/** Body JSON → input bersih + error validasi (server adalah sumber kebenaran). */
export function parseReview(body: Record<string, unknown>) {
  const str = (k: keyof ReviewInput) => String(body[k] ?? "").trim();
  const input: ReviewInput = {
    title: str("title"),
    excerpt: str("excerpt"),
    category: str("category"),
    book_title: str("book_title"),
    book_author: str("book_author"),
    rating: str("rating"),
    cover_image: str("cover_image"),
    content: sanitizeHtml(str("content"), sanitizeOptions).replace(/(<p>(<br \/>)?<\/p>)+$/, ""), // paragraf kosong di akhir dari editor
  };
  return { input, rating: input.rating ? Number(input.rating) : null, errors: validateReview(input) };
}

/** Teks polos dari HTML ulasan (jumlah kata, deskripsi). */
export const plainText = (html: string) =>
  html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/** Satu ulasan + data penulis. Dibungkus cache() karena generateMetadata, halaman dan OG image memanggilnya bersamaan. */
export const getReview = cache(async (slug: string): Promise<Review | null> => {
  if (!db) return null;
  const { rows } = await db.query<Review>(
    `select r.*, u.avatar as author_avatar, u.username as author_username,
            b.slug as book_slug, b.cover_edition as book_cover_edition
       from reviews r left join "user" u on u.id = r.user_id left join books b on b.id = r.book_id
      where r.slug = $1`,
    [slug]
  );
  return rows[0] ?? null;
});

/** Kategori yang pernah dipakai, untuk saran isian. */
export async function getCategories() {
  if (!db) return [];
  const { rows } = await db.query<{ category: string }>(
    "select distinct category from reviews where category is not null order by category"
  );
  return rows.map((r) => r.category);
}

/** Ulasan milik pengguna, terbaru dulu. */
export async function getUserReviews(userId: string, limit?: number): Promise<ReviewSummary[]> {
  if (!db) return [];
  const { rows } = await db.query<ReviewSummary>(
    `select ${SUMMARY_COLUMNS} from reviews r where r.user_id = $1 order by r.date desc limit $2`, // limit null = semua
    [userId, limit ?? null]
  );
  return rows;
}

/** Ulasan lain untuk "Baca juga": kategori sama dulu, lalu terbaru. */
export async function getRelatedReviews(review: Review, limit = 3): Promise<ReviewSummary[]> {
  if (!db) return [];
  const { rows } = await db.query<ReviewSummary>(
    `select ${SUMMARY_COLUMNS} from reviews r
      where r.slug <> $1
      order by (r.category is not distinct from $2) desc, (r.book_author is not distinct from $3 and r.book_author is not null) desc, r.date desc
      limit $4`,
    [review.slug, review.category ?? null, review.book_author ?? null, limit]
  );
  return rows;
}
