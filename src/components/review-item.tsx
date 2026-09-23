import Link from "next/link";
import { Star } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Review } from "@/types/review";
import { BookCover } from "@/components/reading";

export function Rating({ value }: { value?: number }) {
  if (!value) return null;
  return (
    <span className="inline-flex items-center gap-1">
      <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
      <span>{value}/5</span>
    </span>
  );
}

export function ReviewItem({ review, grid = true }: { review: Review; grid?: boolean }) {
  return (
    <article className={`relative flex gap-4 border-t border-border py-5 first:border-t-0 md:py-6 ${grid ? "md:nth-[-n+2]:border-t-0" : ""}`}>
      <div className="min-w-0 flex-1">
        <p className="kicker text-primary">{review.category || "Ulasan"}</p>
        <h2 className="mt-1.5 text-lg font-bold leading-snug tracking-tight md:text-xl">
          <Link href={`/reviews/${review.slug}`} className="after:absolute after:inset-0 hover:text-primary">
            {review.title}
          </Link>
        </h2>
        <p className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-muted-foreground md:text-base">{review.excerpt}</p>
        <p className="kicker mt-2.5 flex flex-wrap items-center gap-x-1.5 font-medium">
          <span className="text-foreground/80">{review.author}</span>
          <span>·</span>
          <time dateTime={review.date}>{formatDate(review.date, true)}</time>
        </p>
      </div>
      {review.book_title && <BookCover title={review.book_title} className="mt-1 w-12 md:w-14" />}
    </article>
  );
}

/** Daftar ulasan: satu kolom di mobile, dua kolom dari tablet ke atas (kecuali `grid={false}`). */
export function ReviewList({ reviews, grid = true }: { reviews: Review[]; grid?: boolean }) {
  return (
    <div className={grid ? "md:grid md:grid-cols-2 md:gap-x-10 lg:gap-x-12" : undefined}>
      {reviews.map((review) => (
        <ReviewItem key={review.slug} review={review} grid={grid} />
      ))}
    </div>
  );
}
