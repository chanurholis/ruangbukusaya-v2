import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { BookCover } from "@/components/book-cover";
import type { Review } from "@/types/review";

export const revalidate = 60;

async function getReviews(): Promise<Review[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from("reviews")
    .select("*")
    .order("date", { ascending: false });
  return data ?? [];
}

function formatDate(date: string, opts?: Intl.DateTimeFormatOptions) {
  return new Date(date).toLocaleDateString("id-ID", opts ?? { day: "numeric", month: "short", year: "numeric" });
}

function Stars({ rating }: { rating?: number }) {
  if (!rating) return null;
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= rating ? "star-filled" : "star-empty"}>★</span>
      ))}
    </div>
  );
}

export default async function HomePage() {
  const reviews = await getReviews();
  const featured = reviews[0];
  const rest = reviews.slice(1);

  if (reviews.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <section className="glass glass-hover rounded-2xl p-8 text-center">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Ruang Buku Saya
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Kumpulan ulasan dan catatan kritis atas karya sastra dan buku pilihan.
          </p>
          <Link
            href="/editor"
            className="btn-shine mt-6 inline-block rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300 hover:bg-primary/90"
          >
            Tulis Ulasan Pertama →
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Hero — Featured Review (Editorial Asymmetric) */}
      {featured && (
        <section className="glass glass-hover group relative mb-10 overflow-hidden rounded-2xl p-6 sm:p-8">
          <div className="grid items-center gap-8 md:grid-cols-12">
            {/* Left — editorial text */}
            <div className="md:col-span-7">
              <span className="mb-3 inline-block rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
                {featured.category || "Ulasan Pilihan"}
              </span>
              <h1 className="font-heading text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                {featured.title}
              </h1>
              {featured.book_title && (
                <p className="mt-2 text-sm italic text-muted-foreground">
                  Buku: <strong className="not-italic text-foreground/80">{featured.book_title}</strong>
                  {featured.book_author && ` oleh ${featured.book_author}`}
                </p>
              )}
              <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {featured.excerpt}
              </p>
              <div className="mt-5 flex items-center gap-4">
                <Stars rating={featured.rating} />
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground/70">{featured.author}</span>
                  <span>&middot;</span>
                  <time>{formatDate(featured.date)}</time>
                </div>
              </div>
              <Link
                href={`/reviews/${featured.slug}`}
                className="btn-shine mt-6 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300 hover:bg-primary/90"
              >
                Baca Ulasan Lengkap →
              </Link>
            </div>

            {/* Right — book cover */}
            <div className="hidden md:col-span-5 md:flex md:items-center md:justify-center">
              <div className="relative">
                <BookCover
                  src={featured.cover_image}
                  title={featured.book_title || featured.title}
                  author={featured.book_author}
                  size="lg"
                  className="shadow-2xl shadow-primary/10"
                />
                <div className="absolute -inset-4 -z-10 rounded-2xl bg-primary/5 blur-2xl" />
              </div>
            </div>
          </div>
          <Link href={`/reviews/${featured.slug}`} className="absolute inset-0" aria-label={featured.title} />
        </section>
      )}

      {/* Latest sidebar list */}
      {rest.length > 0 && (
        <div className="mb-10 flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-foreground">Ulasan Terbaru</h2>
          <Link href="/reviews" className="text-xs font-medium text-primary transition-all duration-300 hover:text-primary/80">
            Lihat Semua →
          </Link>
        </div>
      )}

      {/* Review Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((review) => (
          <article
            key={review.slug}
            className="glass glass-hover group relative flex flex-col justify-between overflow-hidden rounded-xl"
          >
            {/* Book cover top area */}
            <div className="overflow-hidden">
              <BookCover
                src={review.cover_image}
                title={review.book_title || review.title}
                size="sm"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                {/* Meta */}
                <div className="mb-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-semibold text-primary">{review.category || "Ulasan"}</span>
                  <time>{formatDate(review.date, { month: "short", day: "numeric" })}</time>
                </div>

                {/* Title */}
                <h3 className="font-heading text-base font-bold leading-snug text-foreground transition-colors duration-300 group-hover:text-primary">
                  {review.title}
                </h3>

                {/* Rating */}
                <div className="mt-1.5">
                  <Stars rating={review.rating} />
                </div>

                {/* Excerpt */}
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {review.excerpt}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs">
                <span className="font-medium text-muted-foreground">{review.author}</span>
                <span className="font-semibold text-primary transition-all duration-300 group-hover:translate-x-0.5">
                  Baca →
                </span>
              </div>
            </div>

            <Link href={`/reviews/${review.slug}`} className="absolute inset-0" aria-label={review.title} />
          </article>
        ))}
      </div>
    </div>
  );
}
