// Alamat halaman publik di satu tempat, agar tautan, canonical, sitemap dan JSON-LD selalu sama.
import { slugify } from "@/lib/slug";

export const reviewPath = (slug: string) => `/reviews/${slug}`;
export const bookPath = (slug: string) => `/books/${slug}`;
export const authorPath = (username: string) => `/author/${username}`;

/** Arsip semua ulasan; halaman 1 tanpa nomor. */
export const archivePath = (page = 1) => (page > 1 ? `/reviews/page/${page}` : "/reviews");

/** Arsip satu kategori; slug dari nama kategori ("Fiksi Sejarah" → fiksi-sejarah). */
export const categoryPath = (category: string, page = 1) =>
  `/categories/${slugify(category, "lainnya")}${page > 1 ? `/page/${page}` : ""}`;

export const searchPath = (q: string) => `/search?q=${encodeURIComponent(q)}`;

/** Editor ulasan baru dengan data buku terisi. */
export function writeReviewPath(title: string, author?: string | null) {
  const p = new URLSearchParams({ judul: title });
  if (author) p.set("penulis", author);
  return `/editor?${p}`;
}
