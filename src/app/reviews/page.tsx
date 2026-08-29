import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { BookCover } from "@/components/book-cover";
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

function Stars({ rating }: { rating?: number }) {
  if (!rating) return null;
  return (
    <div className="flex gap-0.5 text-xs">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= rating ? "star-filled" : "star-empty"}>★</span>
      ))}
    </div>
  );
}

export default async function ReviewsPage() {
  const reviews = await getReviews();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Arsip Ulasan Buku
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {reviews.length} artikel ulasan terkini
        </p>
      </header>

      {reviews.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Belum ada ulasan.{" "}
            <Link href="/editor" className="text-primary transition-all duration-300 hover:text-primary/80">
              Tulis ulasan pertama →
            </Link>
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.slug}
              className="glass glass-hover group relative flex flex-col justify-between overflow-hidden rounded-xl"
            >
              {/* Cover area */}
              <div className="overflow-hidden">
                <BookCover
                  src={review.cover_image}
                  title={review.book_title || review.title}
                  size="sm"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="mb-2 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 font-semibold text-primary">
                      {review.category || "Ulasan"}
                    </span>
                    <time>
                      {new Date(review.date).toLocaleDateString("id-ID", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </time>
                  </div>
                  <h2 className="font-heading text-base font-bold leading-snug text-foreground transition-colors duration-300 group-hover:text-primary">
                    {review.title}
                  </h2>
                  <div className="mt-1.5">
                    <Stars rating={review.rating} />
                  </div>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                    {review.excerpt}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs font-medium text-muted-foreground">
                  <span>Oleh {review.author}</span>
                  <span className="font-semibold text-primary transition-all duration-300 group-hover:translate-x-0.5">
                    Baca →
                  </span>
                </div>
              </div>
              <Link href={`/reviews/${review.slug}`} className="absolute inset-0" aria-label={review.title} />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
