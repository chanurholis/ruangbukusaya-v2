import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft, SquarePen } from "lucide-react";
import { getUser } from "@/lib/auth";
import { getUserReviews } from "@/lib/reviews";
import { MyReviewRow } from "@/components/my-review-row";

export const metadata: Metadata = { title: "Ulasan saya", robots: { index: false } };

export default async function MyReviewsPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/account/reviews");
  const reviews = await getUserReviews(user.id);

  return (
    <div className="site-container pt-8 md:pt-12">
      <Link href="/account" className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" aria-hidden />
        Profil
      </Link>
      <header className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5 md:pb-8">
        <div>
          <p className="kicker">{reviews.length} ulasan</p>
          <h1 className="mt-1.5 text-[26px] font-extrabold leading-tight tracking-tight md:text-4xl">Ulasan saya</h1>
          <p className="mt-1 text-sm text-muted-foreground md:mt-2 md:text-base">Semua ulasan yang kamu terbitkan. Pilih Edit untuk memperbaikinya.</p>
        </div>
        <Link href="/editor" className="btn-pill gap-1.5">
          <SquarePen className="size-4" aria-hidden />
          Tulis ulasan
        </Link>
      </header>

      {reviews.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">Kamu belum menerbitkan ulasan.</p>
      ) : (
        <div className="md:max-w-3xl">
          {reviews.map((r) => (
            <MyReviewRow key={r.id} review={r} />
          ))}
        </div>
      )}
    </div>
  );
}
