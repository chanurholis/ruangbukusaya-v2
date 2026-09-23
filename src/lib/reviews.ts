import sanitizeHtml from "sanitize-html";
import { db } from "@/lib/db";
import { validateReview, type ReviewInput } from "@/lib/validation";
import type { Review } from "@/types/review";

// Konten dirender dengan dangerouslySetInnerHTML, jadi hanya tag dari editor yang lolos.
const sanitizeOptions: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "h2", "h3", "strong", "em", "u", "s", "code", "blockquote", "ul", "ol", "li", "a", "img", "hr"],
  allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt"] },
  allowedSchemes: ["http", "https", "mailto"],
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer nofollow" }),
  },
};

export function slugify(text: string, fallback = "ulasan") {
  return (
    text
      .normalize("NFD") // pisahkan diakritik lalu buang
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || fallback
  );
}

/** Body JSON → input bersih + error validasi (server adalah sumber kebenaran). */
export function parseReview(body: Record<string, unknown>) {
  const str = (k: keyof ReviewInput) => String(body[k] ?? "").trim();
  const input: ReviewInput = {
    title: str("title"),
    excerpt: str("excerpt"),
    category: str("category"),
    book_title: str("book_title"),
    book_author: str("book_author"),
    content: sanitizeHtml(str("content"), sanitizeOptions).replace(/(<p>(<br \/>)?<\/p>)+$/, ""), // paragraf kosong di akhir dari editor
  };
  return { input, errors: validateReview(input) };
}

/** Kategori yang pernah dipakai, untuk saran isian. */
export async function getCategories() {
  if (!db) return [];
  const { rows } = await db.query<{ category: string }>(
    "select distinct category from reviews where category is not null order by category"
  );
  return rows.map((r) => r.category);
}

/** Ulasan milik pengguna, terbaru dulu. */
export async function getUserReviews(userId: string, limit?: number): Promise<Review[]> {
  if (!db) return [];
  const { rows } = await db.query<Review>(
    "select * from reviews where user_id = $1 order by date desc limit $2", // limit null = semua
    [userId, limit ?? null]
  );
  return rows;
}
