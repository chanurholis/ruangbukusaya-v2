import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/constants";
import { jakartaIso } from "@/lib/utils";
import { getReviewedBooks } from "@/lib/books";
import { authorPath, bookPath, categoryPath, reviewPath } from "@/lib/urls";

// Dibuat ulang paling lama tiap jam (dan langsung setelah ulasan diterbitkan, lihat lib/revalidate.ts).
// Tanpa ini sitemap dibekukan saat build dan ulasan baru tidak pernah masuk sampai deploy berikutnya.
export const revalidate = 3600;

const lastmod = (date: string, updated: Date | null) => new Date(updated ?? jakartaIso(date) ?? date);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!db) {
    return [
      { url: SITE_URL, changeFrequency: "daily", priority: 1 },
      { url: `${SITE_URL}/reviews`, changeFrequency: "daily", priority: 0.8 },
      { url: `${SITE_URL}/books`, changeFrequency: "daily", priority: 0.7 },
    ];
  }

  const [reviews, authors, categories, books] = await Promise.all([
    db.query<{ slug: string; date: string; updated_at: Date | null }>(
      "select slug, date, updated_at from reviews order by date desc"
    ),
    // Hanya profil yang punya ulasan (profil kosong diberi noindex)
    db.query<{ username: string; date: string }>(
      `select u.username, max(r.date) as date
         from "user" u join reviews r on r.user_id = u.id
        group by u.username`
    ),
    db.query<{ category: string; date: string }>(
      "select category, max(date) as date from reviews where category is not null group by category"
    ),
    getReviewedBooks(5000),
  ]);

  const latest = reviews.rows[0] ? lastmod(reviews.rows[0].date, reviews.rows[0].updated_at) : undefined;

  return [
    { url: SITE_URL, lastModified: latest, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/reviews`, lastModified: latest, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/books`, lastModified: latest, changeFrequency: "daily", priority: 0.7 },
    ...reviews.rows.map((r) => ({
      url: `${SITE_URL}${reviewPath(r.slug)}`,
      lastModified: lastmod(r.date, r.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...categories.rows.map((c) => ({
      url: `${SITE_URL}${categoryPath(c.category)}`,
      lastModified: lastmod(c.date, null),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...books.map((b) => ({
      url: `${SITE_URL}${bookPath(b.slug)}`,
      lastModified: b.last_updated ?? undefined,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...authors.rows.map((a) => ({
      url: `${SITE_URL}${authorPath(a.username)}`,
      lastModified: lastmod(a.date, null),
      changeFrequency: "weekly" as const,
      priority: 0.4,
    })),
  ];
}
