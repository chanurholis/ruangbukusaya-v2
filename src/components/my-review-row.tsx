import Link from "next/link";
import { Pencil } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Review } from "@/types/review";

/** Baris ulasan milik pengguna, dengan tombol edit. */
export function MyReviewRow({ review }: { review: Review }) {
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
        <p className="kicker mt-2 font-medium">
          <time dateTime={review.date}>{formatDate(review.date, true)}</time>
        </p>
      </div>
      <Link
        href={`/editor/${review.id}`}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border px-3.5 text-[13px] font-semibold transition-colors hover:bg-muted"
      >
        <Pencil className="size-3.5" aria-hidden />
        Edit
      </Link>
    </article>
  );
}
