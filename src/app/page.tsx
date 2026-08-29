import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import type { Review } from "@/types/review";

export const revalidate = 60;

async function getReviews(): Promise<Review[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from("reviews")
    .select("*")
    .order("date", { ascending: false });
  return data ?? [];
}

function formatDate(date: string, opts?: Intl.DateTimeFormatOptions) {
  return new Date(date).toLocaleDateString("id-ID", opts ?? { day: "numeric", month: "short", year: "numeric" });
}

export default async function HomePage() {
  const reviews = await getReviews();
  const featured = reviews[0];
  const latest = reviews.slice(1);

  if (reviews.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <section className="mb-8 border-b border-border pb-6">
          <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Ruang Buku Saya
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Kumpulan ulasan dan catatan kritis atas karya sastra dan buku pilihan.
          </p>
        </section>
        <p className="text-sm text-muted-foreground">
          Belum ada ulasan. <Link href="/editor" className="text-primary hover:underline">Tulis ulasan pertama →</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Hero */}
      <section className="mb-8 border-b border-border pb-6">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Ruang Buku Saya
        </h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Kumpulan ulasan dan catatan kritis atas karya sastra dan buku pilihan.
        </p>
      </section>

      {/* Featured + Latest */}
      <div className="grid gap-6 md:grid-cols-12">
        {featured && (
          <article className="group relative flex flex-col justify-between rounded-lg border border-border bg-card p-4 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm sm:p-5 md:col-span-7">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary" className="text-primary font-semibold">
                  {featured.category || "Pilihan"}
                </Badge>
                <span>&middot;</span>
                <time>{formatDate(featured.date)}</time>
              </div>
              <h2 className="font-serif text-xl font-bold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-2xl">
                <Link href={`/reviews/${featured.slug}`}>{featured.title}</Link>
              </h2>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {featured.excerpt}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3 text-xs">
              <span className="font-medium text-muted-foreground">Oleh {featured.author}</span>
              <span className="font-semibold text-primary group-hover:underline">Baca Ulasan &rarr;</span>
            </div>
            <Link href={`/reviews/${featured.slug}`} className="absolute inset-0" aria-label={featured.title} />
          </article>
        )}

        {latest.length > 0 && (
          <div className="flex flex-col gap-3 md:col-span-5">
            <div className="flex items-center justify-between border-b border-border pb-1.5 text-xs font-semibold text-foreground">
              <span>ULASAN TERBARU</span>
              <Link href="/reviews" className="font-normal text-primary hover:underline">
                Lihat Semua &rarr;
              </Link>
            </div>
            <div className="flex flex-col divide-y divide-border/50 rounded-lg border border-border bg-card">
              {latest.map((item) => (
                <article key={item.slug} className="group relative p-3.5 transition-colors hover:bg-accent/50">
                  <div className="mb-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="font-semibold text-primary">{item.category || "Resensi"}</span>
                    <span>&middot;</span>
                    <time>{formatDate(item.date, { day: "numeric", month: "short" })}</time>
                  </div>
                  <h3 className="font-serif text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                    <Link href={`/reviews/${item.slug}`}>{item.title}</Link>
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {item.excerpt}
                  </p>
                  <Link href={`/reviews/${item.slug}`} className="absolute inset-0" aria-label={item.title} />
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* All reviews grid */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-2">
          <h2 className="font-serif text-lg font-bold text-foreground">Semua Catatan Ulasan</h2>
          <Link href="/reviews" className="text-xs font-medium text-primary hover:underline">
            Arsip &rarr;
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.slug}
              className="group relative flex flex-col justify-between rounded-lg border border-border bg-card p-4 shadow-xs transition-all hover:border-primary/40 hover:shadow-xs"
            >
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-semibold text-primary">{review.category || "Ulasan"}</span>
                  <time>{formatDate(review.date, { month: "short", day: "numeric" })}</time>
                </div>
                <h3 className="font-serif text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                  <Link href={`/reviews/${review.slug}`}>{review.title}</Link>
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {review.excerpt}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-2.5 text-xs font-medium text-muted-foreground">
                <span>{review.author}</span>
                <span className="text-primary">Baca &rarr;</span>
              </div>
              <Link href={`/reviews/${review.slug}`} className="absolute inset-0" aria-label={review.title} />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
