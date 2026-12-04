import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { db } from "@/lib/db";
import { FEED_TYPES, OG_BASE, OG_IMAGE } from "@/lib/constants";
import { SUMMARY_COLUMNS } from "@/lib/reviews";
import { breadcrumbLd } from "@/lib/seo";
import { Input } from "@/components/ui/input";
import { ReviewList } from "@/components/review-item";
import { JsonLd } from "@/components/json-ld";
import type { ReviewSummary } from "@/types/review";

const PAGE_SIZE = 20;
const pageTitle = "Arsip Ulasan Buku";
const pageDesc = "Daftar lengkap ulasan dan resensi buku di Ruang Buku Saya.";

type Filter = { q?: string; category?: string; page?: string };
type Props = { searchParams: Promise<Filter> };

function parse(f: Filter) {
  const page = Math.max(1, Math.floor(Number(f.page)) || 1);
  return { q: (f.q ?? "").trim(), category: (f.category ?? "").trim(), page };
}

function href(f: { q?: string; category?: string; page?: number }) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.category) p.set("category", f.category);
  if (f.page && f.page > 1) p.set("page", String(f.page));
  return p.size ? `/reviews?${p}` : "/reviews";
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q, category, page } = parse(await searchParams);
  const base = category ? `Ulasan Buku ${category}` : pageTitle;
  const title = page > 1 ? `${base} — Halaman ${page}` : base;
  const description = category ? `Kumpulan ulasan dan resensi buku kategori ${category} di Ruang Buku Saya.` : pageDesc;
  const url = href({ category, page });
  return {
    title,
    description,
    // Hasil pencarian tidak diindeks (konten tipis & duplikat); halaman kategori diindeks sebagai halaman sendiri
    robots: q ? { index: false, follow: true } : undefined,
    alternates: { canonical: url, types: FEED_TYPES },
    openGraph: { ...OG_BASE, type: "website", title, description, url, images: [OG_IMAGE] },
  };
}

async function getArchive({ q, category, page }: ReturnType<typeof parse>) {
  if (!db) return { reviews: [] as ReviewSummary[], total: 0, categories: [] as string[] };
  const [reviews, categories] = await Promise.all([
    db.query<ReviewSummary & { total: number }>(
      `select ${SUMMARY_COLUMNS}, count(*) over ()::int as total from reviews r
        where ($1::text is null or r.title ilike $1 or r.excerpt ilike $1 or r.book_title ilike $1 or r.book_author ilike $1 or r.author ilike $1)
          and ($2::text is null or r.category = $2)
        order by r.date desc
        limit $3 offset $4`,
      [q ? `%${q.replace(/[%_\\]/g, "\\$&")}%` : null, category || null, PAGE_SIZE, (page - 1) * PAGE_SIZE]
    ),
    db.query<{ category: string }>("select distinct category from reviews where category is not null order by category"),
  ]);
  return {
    reviews: reviews.rows,
    total: reviews.rows[0]?.total ?? 0,
    categories: categories.rows.map((r) => r.category),
  };
}

export default async function ReviewsPage({ searchParams }: Props) {
  const filter = parse(await searchParams);
  const { q: query, category, page } = filter;
  const { reviews, total, categories } = await getArchive(filter);
  if (db && page > 1 && reviews.length === 0) notFound(); // halaman di luar jangkauan: 404, bukan halaman kosong
  const filtered = !!(query || category);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const chip = (active: boolean) =>
    `inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition-colors ${
      active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
    }`;
  const pager = "inline-flex h-10 items-center gap-1 rounded-full border border-border px-4 text-sm font-semibold transition-colors hover:bg-muted";

  return (
    <div className="site-container pt-8 md:pt-12">
      <JsonLd
        data={breadcrumbLd([
          { name: "Beranda", path: "/" },
          { name: "Ulasan", path: "/reviews" },
          ...(category ? [{ name: category, path: href({ category }) }] : []),
        ])}
      />
      <header className="border-b border-border pb-5 md:pb-8">
        <p className="kicker">{filtered ? `${total} ulasan ditemukan` : `${total} ulasan`}</p>
        <h1 className="mt-1.5 text-[26px] font-extrabold leading-tight tracking-tight md:text-4xl">
          {category ? `Ulasan ${category}` : pageTitle}
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground md:mt-2 md:text-base">
          {category ? `Semua ulasan buku dalam kategori ${category}.` : pageDesc}
        </p>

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
            {filtered ? "Lihat semua ulasan" : "Tulis ulasan pertama"}
          </Link>
        </div>
      ) : (
        <>
          <ReviewList reviews={reviews} />
          {pages > 1 && (
            <nav aria-label="Halaman" className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-6">
              {page > 1 ? (
                <Link href={href({ q: query, category, page: page - 1 })} rel="prev" className={pager}>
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
                <Link href={href({ q: query, category, page: page + 1 })} rel="next" className={pager}>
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
