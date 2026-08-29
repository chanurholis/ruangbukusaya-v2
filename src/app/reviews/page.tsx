import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import type { Review } from "@/types/review";
import { SITE_URL, SITE_NAME } from "@/lib/constants";
import type { Metadata } from "next";

export const revalidate = 60;

const pageTitle = "Arsip Ulasan Buku";
const pageDesc = "Daftar lengkap ulasan dan resensi buku di Ruang Buku Saya.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDesc,
  alternates: { canonical: `${SITE_URL}/reviews` },
  openGraph: {
    title: pageTitle,
    description: pageDesc,
    url: `${SITE_URL}/reviews`,
    siteName: SITE_NAME,
  },
};

async function getReviews(): Promise<Review[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from("reviews")
    .select("*")
    .order("date", { ascending: false });
  return data ?? [];
}

export default async function ReviewsPage() {
  const reviews = await getReviews();

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-6 border-b border-border pb-3">
        <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
          Arsip Ulasan Buku
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          {reviews.length} artikel ulasan terkini
        </p>
      </header>

      {reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Belum ada ulasan. <Link href="/editor" className="text-primary hover:underline">Tulis ulasan pertama →</Link>
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.slug}
              className="group relative flex flex-col justify-between rounded-lg border border-border bg-card p-4 shadow-xs transition-all hover:border-primary/40 hover:shadow-xs"
            >
              <div>
                <div className="mb-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <Badge variant="secondary" className="text-primary font-semibold">
                    {review.category || "Ulasan"}
                  </Badge>
                  <time>
                    {new Date(review.date).toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </time>
                </div>
                <h2 className="font-serif text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                  <Link href={`/reviews/${review.slug}`}>{review.title}</Link>
                </h2>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                  {review.excerpt}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-2.5 text-xs font-medium text-muted-foreground">
                <span>Oleh {review.author}</span>
                <span className="text-primary group-hover:underline">Baca &rarr;</span>
              </div>
              <Link href={`/reviews/${review.slug}`} className="absolute inset-0" aria-label={review.title} />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
