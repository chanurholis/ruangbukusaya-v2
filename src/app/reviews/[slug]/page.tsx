import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { SITE_URL, SITE_NAME } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { Rating } from "@/components/review-item";
import { ShareButton } from "@/components/share-button";
import { Avatar } from "@/components/avatar";
import type { Review } from "@/types/review";
import type { Metadata } from "next";

export const revalidate = 60;

async function getReview(slug: string): Promise<Review | null> {
  if (!db) return null;
  const { rows } = await db.query<Review>(
    `select r.*, u.avatar as author_avatar, u.username as author_username from reviews r left join "user" u on u.id = r.user_id where r.slug = $1`,
    [slug]
  );
  return rows[0] ?? null;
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
    <div className="site-container">
      {/* Mobile & tablet: tombol bulat; desktop: tautan teks + kartu samping */}
      <div className="flex items-center justify-between pt-4 md:pt-8 lg:hidden">
        <Link href="/reviews" className="btn-circle" aria-label="Kembali ke semua ulasan">
          <ChevronLeft className="size-6" aria-hidden />
        </Link>
        <ShareButton title={review.title} />
      </div>
      <Link
        href="/reviews"
        className="hidden items-center gap-1 pt-10 text-sm font-medium text-muted-foreground hover:text-foreground lg:inline-flex"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Semua ulasan
      </Link>

      <header className="max-w-3xl pt-5 md:pt-8 lg:pt-6">
        <p className="kicker text-primary">{review.category || "Ulasan Buku"}</p>
        <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight md:text-4xl lg:text-[44px] lg:leading-[1.1]">
          {review.title}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground md:mt-4 md:text-xl">{review.excerpt}</p>
      </header>

      <div className="lg:mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16 lg:border-t lg:border-border lg:pt-10">
        <aside className="mt-4 flex flex-col gap-4 border-b border-border pb-5 md:mt-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:self-start lg:rounded-2xl lg:border lg:bg-muted/40 lg:p-5">
          {review.book_title && (
            <p className="flex items-start gap-2 text-sm text-muted-foreground lg:order-2 lg:border-t lg:border-border lg:pt-4">
              <BookOpen className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                <em className="text-foreground/80">{review.book_title}</em>
                {review.book_author && (
                  <>
                    <span className="lg:hidden"> · </span>
                    <span className="lg:block">{review.book_author}</span>
                  </>
                )}
              </span>
            </p>
          )}

          <div className="flex items-center gap-3 lg:order-1">
            {review.author_username ? (
              <Link href={`/author/${review.author_username}`} className="shrink-0 transition-transform hover:scale-105" aria-label={`Profil ${review.author}`}>
                <Avatar name={review.author} emoji={review.author_avatar} className={review.author_avatar ? "size-10 text-xl" : "size-10 text-sm"} />
              </Link>
            ) : (
              <Avatar name={review.author} className="size-10 text-sm" />
            )}
            <div className="kicker min-w-0 flex-1 font-medium leading-snug">
              {review.author_username ? (
                <Link href={`/author/${review.author_username}`} className="text-foreground/80 hover:text-primary hover:underline">
                  {review.author}
                </Link>
              ) : (
                <p className="text-foreground/80">{review.author}</p>
              )}
              <p>
                <time dateTime={review.date}>{formatDate(review.date, true)}</time>
                <span className="lg:hidden"> · </span>
                <span className="lg:block">{readTime} mnt baca</span>
              </p>
            </div>
            {review.rating && (
              <span className="rounded-full bg-muted px-4 py-2 text-[15px] font-semibold lg:hidden">
                <Rating value={review.rating} />
              </span>
            )}
          </div>

          {review.rating && (
            <p className="hidden items-center justify-between border-t border-border pt-4 text-sm lg:order-3 lg:flex">
              <span className="text-muted-foreground">Rating</span>
              <span className="font-semibold">
                <Rating value={review.rating} />
              </span>
            </p>
          )}

          <div className="hidden lg:order-4 lg:block">
            <ShareButton title={review.title} variant="pill" />
          </div>
        </aside>

        <div className="lg:col-start-1 lg:row-start-1">
          <article className="prose max-w-2xl pt-6 lg:pt-0" dangerouslySetInnerHTML={{ __html: review.content }} />

          <div className="mt-6 flex justify-center border-t border-border pt-8 lg:mt-10 lg:justify-start">
            <Link href="/reviews" className="btn-pill">
              Lihat ulasan lainnya
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
