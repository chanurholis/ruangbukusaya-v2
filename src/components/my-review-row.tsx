import Link from "next/link";
import { Pencil } from "lucide-react";
import { formatDate, jakartaIso } from "@/lib/utils";
import { Rating } from "@/components/review-item";
import { DeleteReviewButton } from "@/components/delete-review-button";
import type { ReviewSummary } from "@/types/review";

/** Baris ulasan milik pengguna, dengan tombol edit & hapus. */
export function MyReviewRow({ review }: { review: ReviewSummary }) {
  return (
    <article className="flex items-start gap-4 border-t border-border py-4 first:border-t-0">
      <div className="min-w-0 flex-1">
        <p className="kicker text-primary">{review.category || "Ulasan"}</p>
        <h3 className="mt-1 font-bold leading-snug tracking-tight md:text-lg">
          <Link href={`/reviews/${review.slug}`} className="hover:text-primary">
            {review.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{review.excerpt}</p>
        <p className="kicker mt-2 flex flex-wrap items-center gap-x-1.5 font-medium">
          <time dateTime={jakartaIso(review.date)}>{formatDate(review.date, true)}</time>
          {review.rating && (
            <>
              <span>·</span>
              <span className="normal-case tracking-normal text-foreground/80">
                <Rating value={review.rating} />
              </span>
            </>
          )}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Link
          href={`/editor/${review.id}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3.5 text-[13px] font-semibold transition-colors hover:bg-muted"
        >
          <Pencil className="size-3.5" aria-hidden />
          Edit
        </Link>
        {review.id && <DeleteReviewButton id={review.id} title={review.title} />}
      </div>
    </article>
  );
}
