import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { OG_BASE } from "@/lib/constants";
import { formatDate, jakartaIso, readMinutes } from "@/lib/utils";
import { getRelatedReviews, getReview, plainText } from "@/lib/reviews";
import { absolute, breadcrumbLd, reviewLd, toIso } from "@/lib/seo";
import { Rating, ReviewList } from "@/components/review-item";
import { ShareButton } from "@/components/share-button";
import { Avatar } from "@/components/avatar";
import { JsonLd } from "@/components/json-ld";
import { BookCover, CoverCredit } from "@/components/book-cover";
import { findCover } from "@/lib/cover-index";
import type { Metadata } from "next";
import { bookPath, categoryPath } from "@/lib/urls";

export const revalidate = 60;

// Tanpa daftar slug saat build; tiap ulasan dirender saat pertama dibuka lalu di-cache (ISR).
// Tanpa fungsi ini Next memperlakukan rute dinamis sebagai render-per-request dan `revalidate` tidak berlaku.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const review = await getReview(slug);
  if (!review) return { title: "Tidak ditemukan", robots: { index: false } };
  const url = `/reviews/${slug}`;
  const title = review.book_title && !review.title.toLowerCase().includes(review.book_title.toLowerCase())
    ? `${review.title} (Ulasan ${review.book_title})`
    : review.title;
  return {
    title,
    description: review.excerpt,
    alternates: { canonical: url },
    authors: [{ name: review.author, url: review.author_username ? `/author/${review.author_username}` : undefined }],
    keywords: [review.book_title, review.book_author, review.category, "ulasan buku", "resensi"].filter((k): k is string => !!k),
    openGraph: {
      ...OG_BASE,
      type: "article",
      title: review.title,
      description: review.excerpt,
      url,
      publishedTime: jakartaIso(review.date),
      modifiedTime: toIso(review.updated_at),
      authors: [review.author_username ? absolute(`/author/${review.author_username}`) : review.author],
      section: review.category ?? undefined,
    },
  };
}

export default async function ReviewDetailPage({ params }: Props) {
  const { slug } = await params;
  const review = await getReview(slug);
  if (!review) notFound();

  const wordCount = plainText(review.content).split(" ").filter(Boolean).length;
  const readTime = readMinutes(wordCount);
  const coverRef = review.book_title
    ? { title: review.book_title, bookSlug: review.book_slug, edition: review.book_cover_edition, image: review.cover_image }
    : null;
  const [related, cover] = await Promise.all([getRelatedReviews(review), coverRef ? findCover(coverRef) : null]);
  const category = review.category || "Ulasan Buku";

  return (
    <div className="site-container">
      <JsonLd
        data={[
          reviewLd(review, wordCount, cover),
          breadcrumbLd([
            { name: "Beranda", path: "/" },
            { name: "Ulasan", path: "/reviews" },
            ...(review.category ? [{ name: review.category, path: categoryPath(review.category) }] : []),
            { name: review.title, path: `/reviews/${review.slug}` },
          ]),
        ]}
      />

      {/* Mobile & tablet: tombol bulat; desktop: tautan teks + kartu samping */}
      <div className="flex items-center justify-between pt-4 md:pt-8 lg:hidden">
        <Link href="/reviews" className="btn-circle" aria-label="Kembali ke semua ulasan">
          <ChevronLeft className="size-6" aria-hidden />
        </Link>
        <ShareButton title={review.title} />
      </div>
      <nav aria-label="Breadcrumb" className="hidden pt-10 text-sm font-medium text-muted-foreground lg:block">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/reviews" className="inline-flex items-center gap-1 hover:text-foreground">
              <ChevronLeft className="size-4" aria-hidden />
              Semua ulasan
            </Link>
          </li>
          {review.category && (
            <>
              <li aria-hidden>/</li>
              <li>
                <Link href={categoryPath(review.category)} className="hover:text-foreground">
                  {review.category}
                </Link>
              </li>
            </>
          )}
        </ol>
      </nav>

      <header className="max-w-3xl pt-5 md:pt-8 lg:pt-6">
        <p className="kicker text-primary">
          {review.category ? (
            <Link href={categoryPath(review.category)} className="hover:underline">
              {category}
            </Link>
          ) : (
            category
          )}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight md:text-4xl lg:text-[44px] lg:leading-[1.1]">
          {review.title}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground md:mt-4 md:text-xl">{review.excerpt}</p>
      </header>

      <div className="lg:mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16 lg:border-t lg:border-border lg:pt-10">
        <aside className="mt-4 flex flex-col gap-4 border-b border-border pb-5 md:mt-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:self-start lg:rounded-2xl lg:border lg:bg-muted/40 lg:p-5">
          {coverRef && (
            <div className="flex items-start gap-3 text-sm text-muted-foreground lg:order-2 lg:border-t lg:border-border lg:pt-4">
              {/* alt kosong: judul buku tertulis tepat di sebelahnya */}
              <BookCover {...coverRef} alt="" className="w-12 lg:w-16" />
              <div className="min-w-0">
                <p>
                  {review.book_slug ? (
                    <Link href={bookPath(review.book_slug)} className="text-foreground/80 underline decoration-border underline-offset-2 hover:text-primary hover:decoration-primary">
                      <em>{review.book_title}</em>
                    </Link>
                  ) : (
                    <em className="text-foreground/80">{review.book_title}</em>
                  )}
                  {review.book_author && (
                    <>
                      <span className="lg:hidden"> · </span>
                      <span className="lg:block">{review.book_author}</span>
                    </>
                  )}
                </p>
                {cover && <CoverCredit cover={cover} className="mt-1.5" />}
              </div>
            </div>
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
                <Link href={`/author/${review.author_username}`} rel="author" className="text-foreground/80 hover:text-primary hover:underline">
                  {review.author}
                </Link>
              ) : (
                <p className="text-foreground/80">{review.author}</p>
              )}
              <p>
                <time dateTime={jakartaIso(review.date)}>{formatDate(review.date, true)}</time>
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

          {review.updated_at && (
            <p className="kicker mt-6 font-medium">
              Diperbarui <time dateTime={toIso(review.updated_at)}>{formatDate(new Date(review.updated_at).toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }))}</time>
            </p>
          )}

          {related.length > 0 && (
            <section className="mt-10 border-t border-border pt-8" aria-labelledby="baca-juga">
              <h2 id="baca-juga" className="text-lg font-extrabold tracking-tight md:text-xl">
                Baca juga
              </h2>
              <ReviewList reviews={related} grid={false} headingLevel="h3" />
            </section>
          )}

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
