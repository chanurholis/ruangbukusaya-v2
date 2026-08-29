import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { SITE_URL, SITE_NAME } from "@/lib/constants";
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <Link
        href="/reviews"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
      >
        &larr; Semua Ulasan
      </Link>

      <header className="mb-6 border-b border-border pb-5">
        {review.category && (
          <span className="mb-2 inline-block rounded bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
            {review.category}
          </span>
        )}
        <h1 className="font-serif text-2xl font-bold leading-tight text-foreground sm:text-3xl">
          {review.title}
        </h1>
        {review.book_title && (
          <p className="mt-2 font-serif text-sm italic text-muted-foreground">
            Buku: <strong className="not-italic text-foreground">{review.book_title}</strong>
            {review.book_author && ` oleh ${review.book_author}`}
          </p>
        )}
        <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{review.author}</span>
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
      </header>

      <blockquote className="mb-6 rounded-r-md border-l-[3px] border-primary bg-accent/70 p-3.5 font-serif text-sm italic text-foreground/80">
        &ldquo;{review.excerpt}&rdquo;
      </blockquote>

      <article
        className="prose max-w-none text-foreground"
        dangerouslySetInnerHTML={{ __html: review.content }}
      />

      <div className="mt-10 border-t border-border pt-5">
        <div className="flex flex-col items-center justify-between gap-3 rounded-lg border border-border bg-card p-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-serif text-sm font-bold text-foreground">Ruang Buku Saya</p>
            <p className="text-xs text-muted-foreground">Catatan &amp; ulasan literatur.</p>
          </div>
          <Link
            href="/reviews"
            className="rounded-md bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90"
          >
            Lihat Ulasan Lainnya
          </Link>
        </div>
      </div>
    </div>
  );
}
