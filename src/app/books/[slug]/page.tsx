import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BookMarked, ChevronLeft, SquarePen, Star } from "lucide-react";
import { getBook, getBookReviews } from "@/lib/books";
import { OG_BASE } from "@/lib/constants";
import { bookLd, breadcrumbLd } from "@/lib/seo";
import { bookPath, writeReviewPath } from "@/lib/urls";
import { BookCover, CoverCredit } from "@/components/book-cover";
import { findCover } from "@/lib/cover-index";
import { ReviewList } from "@/components/review-item";
import { ShareButton } from "@/components/share-button";
import { JsonLd } from "@/components/json-ld";

export const revalidate = 60;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

const byline = (author: string | null) => (author ? ` karya ${author}` : "");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = await getBook((await params).slug);
  if (!book) return { title: "Buku tidak ditemukan", robots: { index: false } };

  const title = `${book.title}${byline(book.author)}: Ulasan & Rating`;
  const description = book.review_count
    ? `Baca ${book.review_count} ulasan buku ${book.title}${byline(book.author)} dari pembaca Ruang Buku Saya${
        book.avg_rating ? `, rating rata-rata ${book.avg_rating.toLocaleString("id-ID")}/5` : ""
      }.`
    : `Buku ${book.title}${byline(book.author)} di rak pembaca Ruang Buku Saya. Belum ada ulasan, jadilah yang pertama.`;
  const url = bookPath(book.slug);

  return {
    title,
    description,
    alternates: { canonical: url },
    // Buku tanpa ulasan terlalu tipis untuk mesin pencari
    robots: book.review_count ? undefined : { index: false, follow: true },
    openGraph: { ...OG_BASE, type: "website", title, description, url },
  };
}

export default async function BookPage({ params }: Props) {
  const book = await getBook((await params).slug);
  if (!book) notFound();
  const coverRef = { title: book.title, bookSlug: book.slug, edition: book.cover_edition };
  const [reviews, cover] = await Promise.all([getBookReviews(book.id), findCover(coverRef)]);

  const readers = [
    book.reading_now && `${book.reading_now} sedang membaca`,
    book.finished && `${book.finished} sudah menamatkan`,
  ].filter(Boolean);

  return (
    <div className="site-container max-w-3xl">
      <JsonLd
        data={[
          bookLd(book, reviews, cover),
          breadcrumbLd([
            { name: "Beranda", path: "/" },
            { name: "Buku", path: "/books" },
            { name: book.title, path: bookPath(book.slug) },
          ]),
        ]}
      />

      <div className="flex items-center justify-between pt-4 md:pt-8">
        <Link href="/books" className="btn-circle" aria-label="Kembali ke semua buku">
          <ChevronLeft className="size-6" aria-hidden />
        </Link>
        <ShareButton title={book.title} />
      </div>

      <header className="mt-6 flex gap-5 md:gap-8">
        {/* Gambar utama halaman (LCP): dimuat lebih dulu, alt lengkap untuk pencarian gambar */}
        <BookCover {...coverRef} size="lg" preload />
        <div className="min-w-0 flex-1 self-center">
          <p className="kicker text-primary">Buku</p>
          <h1 className="mt-1.5 text-2xl font-extrabold leading-tight tracking-tight md:text-4xl">{book.title}</h1>
          {book.author && <p className="mt-1 text-base text-muted-foreground md:text-lg">{book.author}</p>}

          <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {book.avg_rating ? (
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Rating rata-rata</dt>
                <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
                <dd>
                  <span className="font-bold">{book.avg_rating.toLocaleString("id-ID")}</span>
                  <span className="text-muted-foreground">/5 dari {book.rating_count} rating</span>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="sr-only">Jumlah ulasan</dt>
              <dd className="text-muted-foreground">{book.review_count ? `${book.review_count} ulasan` : "Belum ada ulasan"}</dd>
            </div>
            {readers.length > 0 && (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <dt className="sr-only">Pembaca</dt>
                <BookMarked className="size-4" aria-hidden />
                <dd>{readers.join(" · ")}</dd>
              </div>
            )}
          </dl>
          {cover && <CoverCredit cover={cover} className="mt-3" />}
        </div>
      </header>

      <div className="mt-6 flex flex-wrap gap-3 border-b border-border pb-6">
        <Link href={writeReviewPath(book.title, book.author)} className="btn-pill gap-1.5">
          <SquarePen className="size-4" aria-hidden />
          Tulis ulasan buku ini
        </Link>
      </div>

      <section aria-labelledby="ulasan-buku" className="pt-6">
        <h2 id="ulasan-buku" className="text-lg font-extrabold tracking-tight md:text-xl">
          Ulasan pembaca
        </h2>
        {reviews.length ? (
          <ReviewList reviews={reviews} grid={false} headingLevel="h3" />
        ) : (
          <p className="py-8 text-muted-foreground">Belum ada yang mengulas buku ini. Ceritakan pendapatmu lebih dulu!</p>
        )}
      </section>
    </div>
  );
}
