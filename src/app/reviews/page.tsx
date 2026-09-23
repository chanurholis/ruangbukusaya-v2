import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { SITE_URL, SITE_NAME } from "@/lib/constants";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ReviewList } from "@/components/review-item";
import type { Review } from "@/types/review";

const pageTitle = "Arsip Ulasan Buku";
const pageDesc = "Daftar lengkap ulasan dan resensi buku di Ruang Buku Saya.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDesc,
  alternates: { canonical: `${SITE_URL}/reviews` },
  openGraph: {
    title: pageTitle,
    description: pageDesc,
    url: `${SITE_URL}/reviews`,
    siteName: SITE_NAME,
  },
};

type Filter = { q?: string; category?: string };

async function getArchive({ q, category }: Filter) {
  if (!db) return { reviews: [] as Review[], categories: [] as string[] };
  const [reviews, categories] = await Promise.all([
    db.query<Review>(
      `select * from reviews
        where ($1::text is null or title ilike $1 or excerpt ilike $1 or book_title ilike $1 or book_author ilike $1 or author ilike $1)
          and ($2::text is null or category = $2)
        order by date desc`,
      [q ? `%${q.replace(/[%_\\]/g, "\\$&")}%` : null, category || null]
    ),
    db.query<{ category: string }>("select distinct category from reviews where category is not null order by category"),
  ]);
  return { reviews: reviews.rows, categories: categories.rows.map((r) => r.category) };
}

function href(f: Filter) {
  const p = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]);
  return p.size ? `/reviews?${p}` : "/reviews";
}

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<Filter> }) {
  const { q = "", category = "" } = await searchParams;
  const query = q.trim();
  const { reviews, categories } = await getArchive({ q: query, category });
  const filtered = !!(query || category);

  const chip = (active: boolean) =>
    `inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition-colors ${
      active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
    }`;

  return (
    <div className="site-container pt-8 md:pt-12">
      <header className="border-b border-border pb-5 md:pb-8">
        <p className="kicker">{filtered ? `${reviews.length} ulasan ditemukan` : `${reviews.length} ulasan`}</p>
        <h1 className="mt-1.5 text-[26px] font-extrabold leading-tight tracking-tight md:text-4xl">{pageTitle}</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground md:mt-2 md:text-base">{pageDesc}</p>

        <form action="/reviews" role="search" className="mt-5 flex max-w-xl gap-2">
          {category && <input type="hidden" name="category" value={category} />}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <label htmlFor="q" className="sr-only">Cari ulasan</label>
            <Input id="q" name="q" type="search" defaultValue={query} placeholder="Cari judul, buku, atau penulis…" className="h-11 rounded-full pl-10" />
          </div>
          <button type="submit" className="btn-pill h-11">Cari</button>
        </form>

        <nav aria-label="Kategori" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          <Link href={href({ q: query })} className={chip(!category)}>
            Semua
          </Link>
          {categories.map((c) => (
            <Link key={c} href={href({ q: query, category: c })} className={chip(category === c)} aria-current={category === c ? "page" : undefined}>
              {c}
            </Link>
          ))}
        </nav>
      </header>

      {reviews.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-muted-foreground">
            {filtered ? "Tidak ada ulasan yang cocok dengan pencarianmu." : "Belum ada ulasan."}
          </p>
          <Link href={filtered ? "/reviews" : "/editor"} className="btn-pill mt-5">
            {filtered ? "Hapus filter" : "Tulis ulasan pertama"}
          </Link>
        </div>
      ) : (
        <ReviewList reviews={reviews} />
      )}
    </div>
  );
}
