import Link from "next/link";
import type { Metadata } from "next";
import { supabase } from "@/lib/supabase";
import { SITE_URL, SITE_NAME } from "@/lib/constants";
import { ReviewItem } from "@/components/review-item";
import type { Review } from "@/types/review";

export const revalidate = 60;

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

async function getReviews(): Promise<Review[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from("reviews")
    .select("*")
    .order("date", { ascending: false });
  return data ?? [];
}

export default async function ReviewsPage() {
  const reviews = await getReviews();

  return (
    <div className="mx-auto max-w-2xl px-4 pt-10">
      <header className="border-b border-border pb-6">
        <p className="kicker">{reviews.length} ulasan</p>
        <h1 className="mt-2 text-[32px] font-extrabold leading-tight tracking-tight">{pageTitle}</h1>
        <p className="mt-2 text-[17px] leading-relaxed text-muted-foreground">{pageDesc}</p>
      </header>

      {reviews.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-muted-foreground">Belum ada ulasan.</p>
          <Link href="/editor" className="btn-pill mt-5">
            Tulis ulasan pertama
          </Link>
        </div>
      ) : (
        reviews.map((review) => <ReviewItem key={review.slug} review={review} />)
      )}
    </div>
  );
}
