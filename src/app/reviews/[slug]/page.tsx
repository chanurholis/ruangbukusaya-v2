import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, ChevronLeft } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { SITE_URL, SITE_NAME } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { Rating } from "@/components/review-item";
import { ShareButton } from "@/components/share-button";
import type { Review } from "@/types/review";
import type { Metadata } from "next";

export const revalidate = 60;

async function getReview(slug: string): Promise<Review | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from("reviews")
    .select("*")
    .eq("slug", slug)
    .single();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const review = await getReview(slug);
  if (!review) return { title: "Tidak ditemukan" };
  const url = `${SITE_URL}/reviews/${slug}`;
  return {
    title: review.title,
    description: review.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: review.title,
      description: review.excerpt,
      url,
      siteName: SITE_NAME,
      publishedTime: review.date,
      authors: [review.author],
    },
    twitter: {
      card: "summary_large_image",
      title: review.title,
      description: review.excerpt,
    },
  };
}

export default async function ReviewDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const review = await getReview(slug);
  if (!review) notFound();

  const wordCount = review.content.replace(/<[^>]*>/g, "").trim().split(/\s+/).length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));
  const initials = review.author
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-2xl px-4">
      <div className="flex items-center justify-between pt-4">
        <Link href="/reviews" className="btn-circle" aria-label="Kembali ke semua ulasan">
          <ChevronLeft className="size-6" aria-hidden />
        </Link>
        <ShareButton title={review.title} />
      </div>

      <header className="pt-8">
        <p className="kicker">{review.category || "Ulasan Buku"}</p>
        <h1 className="mt-2 text-[30px] font-extrabold leading-[1.15] tracking-tight sm:text-4xl">
          {review.title}
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{review.excerpt}</p>
        {review.book_title && (
          <p className="mt-4 flex items-start gap-2 text-[15px] text-muted-foreground">
            <BookOpen className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <em className="text-foreground/80">{review.book_title}</em>
              {review.book_author && ` · ${review.book_author}`}
            </span>
          </p>
        )}

        <div className="mt-6 flex items-center gap-3 border-b border-border pb-5">
          <span
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground"
            aria-hidden
          >
            {initials}
          </span>
          <div className="kicker min-w-0 flex-1 font-medium leading-snug">
            <p className="text-foreground/80">{review.author}</p>
            <p>
              <time dateTime={review.date}>{formatDate(review.date, true)}</time> · {readTime} mnt baca
            </p>
          </div>
          {review.rating && (
            <span className="rounded-full bg-muted px-4 py-2 text-[15px] font-semibold">
              <Rating value={review.rating} />
            </span>
          )}
        </div>
      </header>

      <article className="prose pt-6" dangerouslySetInnerHTML={{ __html: review.content }} />

      <div className="mt-6 flex justify-center border-t border-border pt-8">
        <Link href="/reviews" className="btn-pill">
          Lihat ulasan lainnya
        </Link>
      </div>
    </div>
  );
}
