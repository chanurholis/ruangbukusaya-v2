import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";
import { SITE_URL } from "@/lib/constants";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/reviews`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
  ];

  if (!supabase) return staticPages;

  const { data } = await supabase
    .from("reviews")
    .select("slug, date")
    .order("date", { ascending: false });

  const reviewPages: MetadataRoute.Sitemap = (data ?? []).map((r) => ({
    url: `${SITE_URL}/reviews/${r.slug}`,
    lastModified: new Date(r.date),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticPages, ...reviewPages];
}
