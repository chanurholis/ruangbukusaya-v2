import Link from "next/link";
import { Star } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Review } from "@/types/review";

export function Rating({ value }: { value?: number }) {
  if (!value) return null;
  return (
    <span className="inline-flex items-center gap-1">
      <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
      <span>{value}/5</span>
    </span>
  );
}

export function ReviewItem({ review, featured = false }: { review: Review; featured?: boolean }) {
  return (
    <article className="relative border-b border-border py-6 last:border-0">
      <p className="kicker">{review.category || "Ulasan"}</p>
      <h2
        className={
          featured
            ? "mt-2 text-[28px] font-extrabold leading-[1.15] tracking-tight"
            : "mt-1.5 text-xl font-extrabold leading-snug tracking-tight"
        }
      >
        <Link href={`/reviews/${review.slug}`} className="after:absolute after:inset-0 hover:text-primary">
          {review.title}
        </Link>
      </h2>
      <p
        className={`mt-2 leading-relaxed text-muted-foreground ${
          featured ? "text-[17px] line-clamp-3" : "text-[15px] line-clamp-2"
        }`}
      >
        {review.excerpt}
      </p>
      <p className="kicker mt-3 flex flex-wrap items-center gap-x-2 font-medium">
        <span className="text-foreground/80">{review.author}</span>
        <span>·</span>
        <time dateTime={review.date}>{formatDate(review.date)}</time>
        {review.rating && (
          <>
            <span>·</span>
            <Rating value={review.rating} />
          </>
        )}
      </p>
    </article>
  );
}
