import Link from "next/link";
import type { Metadata } from "next";
import { Star } from "lucide-react";
import { getReviewedBooks } from "@/lib/books";
import { OG_BASE, OG_IMAGE } from "@/lib/constants";
import { breadcrumbLd } from "@/lib/seo";
import { bookPath } from "@/lib/urls";
import { BookCover } from "@/components/book-cover";
import { JsonLd } from "@/components/json-ld";

export const revalidate = 60;

const title = "Buku yang Diulas";
const description = "Daftar buku yang sudah diulas pembaca Ruang Buku Saya, lengkap dengan rating rata-rata dan jumlah ulasan.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/books" },
  openGraph: { ...OG_BASE, type: "website", title, description, url: "/books", images: [OG_IMAGE] },
};

export default async function BooksPage() {
  const books = await getReviewedBooks();

  return (
    <div className="site-container">
      <JsonLd
        data={breadcrumbLd([
          { name: "Beranda", path: "/" },
          { name: "Buku", path: "/books" },
        ])}
      />
      <header className="max-w-2xl pt-8 md:pt-12">
        <p className="kicker">{books.length} buku</p>
        <h1 className="mt-1 text-[30px] font-extrabold leading-tight tracking-tight md:text-4xl">{title}</h1>
        <p className="mt-2 text-[17px] text-muted-foreground">Pilih buku untuk membaca semua ulasannya.</p>
      </header>

      {books.length ? (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {books.map((book) => (
            <li key={book.id} className="group relative">
              {/* Varian 400 px cukup untuk kartu; alt kosong karena judul tertulis di bawahnya */}
              <BookCover title={book.title} bookSlug={book.slug} edition={book.cover_edition} size="lg" variant="card" alt="" className="w-full md:w-full" />
              <h2 className="mt-3 line-clamp-2 text-[15px] font-bold leading-snug">
                <Link href={bookPath(book.slug)} className="after:absolute after:inset-0 group-hover:text-primary">
                  {book.title}
                </Link>
              </h2>
              {book.author && <p className="line-clamp-1 text-sm text-muted-foreground">{book.author}</p>}
              <p className="kicker mt-1.5 flex items-center gap-1.5 font-medium">
                {book.avg_rating ? (
                  <>
                    <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
                    <span className="normal-case tracking-normal text-foreground/80">{book.avg_rating.toLocaleString("id-ID")}</span>
                    <span aria-hidden>·</span>
                  </>
                ) : null}
                {book.review_count} ulasan
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-12 text-center text-muted-foreground">Belum ada buku yang diulas.</p>
      )}
    </div>
  );
}
