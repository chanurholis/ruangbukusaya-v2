import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { SITE_NAME, SITE_DESCRIPTION } from "@/lib/constants";
import { ReviewItem } from "@/components/review-item";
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

export default async function HomePage() {
  const reviews = await getReviews();
  const [featured, ...rest] = reviews;

  return (
    <div className="mx-auto max-w-2xl px-4 pt-10">
      <header className="border-b border-border pb-6">
        <p className="kicker">Ulasan &amp; catatan buku</p>
        <h1 className="mt-2 text-[32px] font-extrabold leading-tight tracking-tight">{SITE_NAME}</h1>
        <p className="mt-2 text-[17px] leading-relaxed text-muted-foreground">{SITE_DESCRIPTION}</p>
      </header>

      {!featured ? (
        <div className="py-12 text-center">
          <p className="text-muted-foreground">Belum ada ulasan.</p>
          <Link href="/editor" className="btn-pill mt-5">
            Tulis ulasan pertama
          </Link>
        </div>
      ) : (
        <>
          <ReviewItem review={featured} featured />

          {rest.length > 0 && (
            <section className="mt-4">
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-extrabold tracking-tight">Ulasan Terbaru</h2>
                <Link href="/reviews" className="text-sm font-semibold text-primary hover:underline">
                  Semua
                </Link>
              </div>
              {rest.map((review) => (
                <ReviewItem key={review.slug} review={review} />
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
