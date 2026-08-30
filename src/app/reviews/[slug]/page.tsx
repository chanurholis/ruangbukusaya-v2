import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { SITE_URL, SITE_NAME } from "@/lib/constants";
import { BookCover } from "@/components/book-cover";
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

function Stars({ rating }: { rating?: number }) {
  if (!rating) return null;
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`text-sm ${i <= rating ? "star-filled" : "star-empty"}`}>★</span>
      ))}
    </div>
  );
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

  return (
    <div className="mx-auto max-w-5xl px-3 py-6 sm:px-5 sm:py-8">
      <Link
        href="/reviews"
        className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary transition-all duration-300 hover:text-primary/80"
      >
        ← Semua Ulasan
      </Link>

      {/* Article header */}
      <header className="glass mb-6 rounded-xl p-4 sm:p-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1">
            {review.category && (
              <span className="mb-2 inline-block rounded-full bg-primary/15 px-2.5 py-0.5 text-[10px] font-semibold text-primary">
                {review.category}
              </span>
            )}
            <h1 className="font-heading text-lg font-bold leading-tight text-foreground sm:text-xl">
              {review.title}
            </h1>
            {review.book_title && (
              <p className="mt-2 text-sm italic text-muted-foreground">
                Buku: <strong className="not-italic text-foreground/80">{review.book_title}</strong>
                {review.book_author && ` oleh ${review.book_author}`}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground/70">{review.author}</span>
              <span>&middot;</span>
              <time dateTime={review.date}>
                {new Date(review.date).toLocaleDateString("id-ID", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
              <span>&middot;</span>
              <span>{readTime} mnt baca</span>
            </div>
            <div className="mt-2">
              <Stars rating={review.rating} />
            </div>
          </div>

          {/* Book cover */}
          <div className="hidden sm:block">
            <BookCover
              src={review.cover_image}
              title={review.book_title || review.title}
              author={review.book_author}
              size="md"
              className="shadow-xl shadow-primary/10"
            />
          </div>
        </div>
      </header>

      {/* Excerpt blockquote */}
      <blockquote className="glass mb-6 rounded-lg border-l-[3px] border-primary p-4 text-xs italic text-foreground/70">
        &ldquo;{review.excerpt}&rdquo;
      </blockquote>

      {/* Article body */}
      <article
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: review.content }}
      />

      {/* CTA footer */}
      <div className="mt-8">
        <div className="glass glass-hover flex flex-col items-center justify-between gap-3 rounded-xl p-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-heading text-xs font-bold text-foreground">Ruang Buku Saya</p>
            <p className="text-[11px] text-muted-foreground">Catatan &amp; ulasan literatur.</p>
          </div>
          <Link
            href="/reviews"
            className="btn-shine rounded-md bg-primary px-4 py-1.5 text-[11px] font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all duration-300 hover:bg-primary/90"
          >
            Lihat Ulasan Lainnya
          </Link>
        </div>
      </div>
    </div>
  );
}
