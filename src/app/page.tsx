import Link from "next/link";
import { ArrowRight, BookMarked, SquarePen, Users } from "lucide-react";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { SITE_NAME, SITE_DESCRIPTION, FEED_TYPES, OG_BASE } from "@/lib/constants";
import { SUMMARY_COLUMNS } from "@/lib/reviews";
import { websiteLd } from "@/lib/seo";
import { BookCover } from "@/components/book-cover";
import { JsonLd } from "@/components/json-ld";
import { formatDate, jakartaIso } from "@/lib/utils";
import type { ReviewSummary } from "@/types/review";
import { categoryPath } from "@/lib/urls";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} — Ulasan & Jurnal Bacaan Buku` },
  alternates: { canonical: "/", types: FEED_TYPES },
  openGraph: { ...OG_BASE, type: "website", title: SITE_NAME, description: SITE_DESCRIPTION, url: "/" },
};

async function getHome() {
  if (!db) return { reviews: [] as ReviewSummary[], categories: [], reading: [], total: 0 };
  const [reviews, categories, reading] = await Promise.all([
    db.query<ReviewSummary & { total: number }>(
      `select ${SUMMARY_COLUMNS}, count(*) over ()::int as total from reviews r order by r.date desc limit 7`
    ),
    db.query<{ category: string; count: number }>(
      "select category, count(*)::int as count from reviews where category is not null group by category order by count desc, category limit 10"
    ),
    // Agregat tanpa nama pembaca: buku yang sedang dibaca di tracker (kecuali jurnal yang diprivatkan).
    // Judul & penulis dinormalisasi agar "Laut Bercerita" dan "laut bercerita " dihitung satu buku.
    db.query<{ title: string; author: string | null; cover: string | null; book_slug: string | null; cover_edition: string | null; readers: number }>(
      `select min(r.title) as title, min(r.author) as author, min(r.cover) as cover, count(distinct r.user_id)::int as readers,
              min(b.slug) as book_slug, min(b.cover_edition) as cover_edition
         from readings r join "user" u on u.id = r.user_id left join books b on b.id = r.book_id
        where r.status = 'reading' and u.journal_public
        group by lower(trim(r.title)), lower(trim(coalesce(r.author, '')))
        order by readers desc, max(r.created_at) desc
        limit 8`
    ),
  ]);
  return {
    reviews: reviews.rows,
    categories: categories.rows,
    reading: reading.rows,
    total: reviews.rows[0]?.total ?? 0,
  };
}

function SectionHeader({ title, href, cta }: { title: string; href?: string; cta?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="text-lg font-extrabold tracking-tight md:text-2xl">{title}</h2>
      {href && (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline">
          {cta}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const { reviews, categories, reading, total } = await getHome();
  const [featured, ...latest] = reviews;

  return (
    <div className="site-container pt-8 md:pt-12">
      <JsonLd data={websiteLd()} />
      <header className="max-w-2xl">
        <p className="kicker text-primary">Ulasan &amp; catatan buku</p>
        <h1 className="mt-1.5 text-[28px] font-extrabold leading-tight tracking-tight md:text-5xl">{SITE_NAME}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground md:mt-3 md:text-lg">{SITE_DESCRIPTION}</p>
      </header>

      {!featured ? (
        <div className="mt-10 rounded-3xl border border-dashed border-border py-12 text-center">
          <p className="text-muted-foreground">Belum ada ulasan.</p>
          <Link href="/editor" className="btn-pill mt-5">
            Tulis ulasan pertama
          </Link>
        </div>
      ) : (
        <section className="mt-6 grid gap-8 md:mt-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-12">
          {/* Sorotan: ulasan terbaru */}
          <article className="relative flex flex-col gap-5 rounded-3xl bg-gradient-to-br from-secondary via-secondary/60 to-background p-5 sm:flex-row sm:items-center md:p-8 lg:flex-col lg:items-start">
            {featured.book_title && (
              <BookCover
                title={featured.book_title}
                bookSlug={featured.book_slug}
                edition={featured.book_cover_edition}
                image={featured.cover_image}
                preload
                className="w-20 md:w-28"
              />
            )}
            <div className="min-w-0">
              <p className="kicker text-primary">Sorotan · {featured.category || "Ulasan"}</p>
              <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight md:text-[34px]">
                <Link href={`/reviews/${featured.slug}`} className="after:absolute after:inset-0 hover:text-primary">
                  {featured.title}
                </Link>
              </h2>
              <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground md:text-lg">{featured.excerpt}</p>
              <p className="kicker mt-4 flex flex-wrap items-center gap-x-1.5 font-medium">
                <span className="text-foreground/80">{featured.author}</span>·
                <time dateTime={jakartaIso(featured.date)}>{formatDate(featured.date, true)}</time>
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                Baca ulasan <ArrowRight className="size-4" aria-hidden />
              </span>
            </div>
          </article>

          {/* Terbaru: daftar ringkas */}
          {latest.length > 0 && (
            <div>
              <SectionHeader title="Terbaru" href="/reviews" cta={`Semua ${total}`} />
              <ol className="mt-2">
                {latest.map((r, i) => (
                  <li key={r.slug} className="relative flex gap-4 border-t border-border py-4 first:border-t-0">
                    <span className="w-5 shrink-0 pt-0.5 text-lg font-extrabold tabular-nums text-primary/40">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 font-bold leading-snug tracking-tight">
                        <Link href={`/reviews/${r.slug}`} className="after:absolute after:inset-0 hover:text-primary">
                          {r.title}
                        </Link>
                      </h3>
                      <p className="kicker mt-1.5 font-medium">
                        {r.author} · {formatDate(r.date)}
                      </p>
                    </div>
                    {r.book_title && (
                      <BookCover title={r.book_title} bookSlug={r.book_slug} edition={r.book_cover_edition} image={r.cover_image} alt="" className="w-9 rounded" />
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )}

      {categories.length > 0 && (
        <section className="mt-12 md:mt-16">
          <SectionHeader title="Jelajahi kategori" />
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.category}
                href={categoryPath(c.category)}
                className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold transition-colors hover:border-primary/40 hover:bg-secondary hover:text-primary"
              >
                {c.category}
                <span className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground">{c.count}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {reading.length > 0 && (
        <section className="mt-12 md:mt-16">
          <SectionHeader title="Sedang dibaca pembaca" href="/reading" cta="Catat bacaanmu" />
          <div className="-mx-4 mt-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-4 md:px-0 lg:grid-cols-8">
            {reading.map((b) => (
              <div key={`${b.title}-${b.author}`} className="w-28 shrink-0 snap-start md:w-auto">
                <BookCover
                  title={b.title}
                  bookSlug={b.book_slug}
                  edition={b.cover_edition}
                  color={b.cover}
                  alt=""
                  className="w-full rounded-lg"
                  placeholderClassName="p-2.5 [&>span]:text-[10px]"
                />
                <p className="mt-2 line-clamp-2 text-[13px] font-semibold leading-snug">{b.title}</p>
                {b.author && <p className="truncate text-xs text-muted-foreground">{b.author}</p>}
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                  <Users className="size-3" aria-hidden />
                  {b.readers} pembaca
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12 overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-blue-900 p-6 text-white md:mt-16 md:flex md:items-center md:justify-between md:gap-8 md:p-10">
        <div className="max-w-lg">
          <h2 className="text-xl font-extrabold tracking-tight md:text-3xl">Punya bacaan yang berkesan?</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/80 md:text-base">
            Tulis ulasanmu, atau catat setiap sesi membaca dan lihat kebiasaanmu tumbuh lewat jurnal bacaan.
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
          <Link href="/editor" className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-brand shadow-sm transition-opacity hover:opacity-90">
            <SquarePen className="size-4" aria-hidden />
            Tulis ulasan
          </Link>
          <Link href="/reading" className="inline-flex h-10 items-center gap-2 rounded-full border border-white/40 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10">
            <BookMarked className="size-4" aria-hidden />
            Jurnal bacaan
          </Link>
        </div>
      </section>
    </div>
  );
}
