import Link from "next/link";
import { ChevronLeft, ChevronRight, Library, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ReviewList } from "@/components/review-item";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbLd } from "@/lib/seo";
import type { Archive } from "@/lib/archive";

const chip = (active: boolean) =>
  `inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition-colors ${
    active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
  }`;
const pager = "inline-flex h-10 items-center gap-1 rounded-full border border-border px-4 text-sm font-semibold transition-colors hover:bg-muted";

/** Tampilan arsip bersama untuk /reviews, /categories/[slug] dan /search. */
export function ArchiveView({
  archive: { reviews, pages, categories },
  page,
  title,
  description,
  kicker,
  query = "",
  category,
  pageHref,
  chipHref,
  breadcrumb,
  empty,
}: {
  archive: Archive;
  page: number;
  title: string;
  description: string;
  kicker: string;
  query?: string;
  category?: string;
  pageHref: (page: number) => string;
  /** Tautan chip kategori; null = "Semua" */
  chipHref: (category: string | null) => string;
  breadcrumb: { name: string; path: string }[];
  empty: { text: string; href: string; cta: string };
}) {
  return (
    <div className="site-container pt-8 md:pt-12">
      <JsonLd data={breadcrumbLd([{ name: "Beranda", path: "/" }, ...breadcrumb])} />
      <header className="border-b border-border pb-5 md:pb-8">
        <p className="kicker">{kicker}</p>
        <h1 className="mt-1.5 text-[26px] font-extrabold leading-tight tracking-tight md:text-4xl">{title}</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground md:mt-2 md:text-base">{description}</p>

        <form action="/search" role="search" className="mt-5 flex max-w-xl gap-2">
          {category && <input type="hidden" name="category" value={category} />}
          <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <label htmlFor="q" className="sr-only">
                Cari ulasan
              </label>
              <Input id="q" name="q" type="search" defaultValue={query} placeholder="Cari judul, buku, atau penulis…" className="h-11 rounded-full pl-10" />
            </div>
            <button type="submit" className="btn-pill h-11">
              Cari
            </button>
        </form>

        <nav aria-label="Kategori" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          <Link href={chipHref(null)} className={chip(!category)} aria-current={!category && !query ? "page" : undefined}>
            Semua
          </Link>
          {categories.map((c) => (
            <Link key={c} href={chipHref(c)} className={chip(category === c)} aria-current={category === c ? "page" : undefined}>
              {c}
            </Link>
          ))}
          <Link href="/books" className={`${chip(false)} gap-1.5`}>
            <Library className="size-4" aria-hidden />
            Per buku
          </Link>
        </nav>
      </header>

      {reviews.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-muted-foreground">{empty.text}</p>
          <Link href={empty.href} className="btn-pill mt-5">
            {empty.cta}
          </Link>
        </div>
      ) : (
        <>
          <ReviewList reviews={reviews} />
          {pages > 1 && (
            <nav aria-label="Halaman" className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-6">
              {page > 1 ? (
                <Link href={pageHref(page - 1)} rel="prev" className={pager}>
                  <ChevronLeft className="size-4" aria-hidden />
                  Sebelumnya
                </Link>
              ) : (
                <span />
              )}
              <span className="text-sm text-muted-foreground">
                Halaman {page} dari {pages}
              </span>
              {page < pages ? (
                <Link href={pageHref(page + 1)} rel="next" className={pager}>
                  Berikutnya
                  <ChevronRight className="size-4" aria-hidden />
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
