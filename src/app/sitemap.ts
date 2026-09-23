import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/constants";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/reviews`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
  ];

  if (!db) return staticPages;

  const { rows } = await db.query<{ slug: string; date: string }>(
    "select slug, date from reviews order by date desc"
  );

  const reviewPages: MetadataRoute.Sitemap = rows.map((r) => ({
    url: `${SITE_URL}/reviews/${r.slug}`,
    lastModified: new Date(r.date),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticPages, ...reviewPages];
}
