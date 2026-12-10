import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, BookOpenText, Eye, Settings, SquarePen } from "lucide-react";
import { getUser } from "@/lib/auth";
import { getUserReviews } from "@/lib/reviews";
import { getReadingStats, getReadings, today as getToday } from "@/lib/reading";
import { BookCard, Heatmap, StatCards, StreakCard } from "@/components/reading";
import { ReadingCover } from "@/components/book-cover";
import { MyReviewRow } from "@/components/my-review-row";
import { SignOutButton } from "@/components/auth-forms";
import { Avatar } from "@/components/avatar";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Profil", robots: { index: false } };

function SectionHeader({ title, href, cta }: { title: string; href: string; cta: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="text-lg font-extrabold tracking-tight md:text-xl">{title}</h2>
      <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
        {cta}
        <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </div>
  );
}

export default async function ProfilePage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/account");

  const today = getToday();
  const [readings, allReviews] = await Promise.all([getReadings(user.id), getUserReviews(user.id)]);
  const reviews = allReviews.slice(0, 3);
  const stats = await getReadingStats(user.id, readings);
  const current = readings.filter((r) => r.status === "reading");
  const joined = new Date(user.createdAt).toLocaleDateString("id-ID", { month: "long", year: "numeric" });

  return (
    <div className="site-container pt-8 md:pt-12">
      <header className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-start md:gap-7 md:pb-8">
        <Avatar name={user.name} emoji={user.avatar} className="size-16 text-3xl shadow-lg shadow-primary/15 md:size-20 md:text-4xl" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-extrabold tracking-tight md:text-4xl">{user.name}</h1>
          <p className="truncate text-sm text-muted-foreground md:text-base">{user.email}</p>
          <p className="kicker mt-1.5">
            Bergabung {joined} · {allReviews.length} ulasan · {readings.length} buku di rak
          </p>
          {user.status && (
            <p className="mt-3 inline-block max-w-xl rounded-2xl rounded-tl-sm bg-secondary px-4 py-2.5 text-[15px] leading-relaxed text-secondary-foreground">
              {user.status}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <ProfileForm name={user.name} avatar={user.avatar ?? null} status={user.status ?? null} />
            <Link
              href={`/author/${user.username}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold transition-colors hover:bg-muted"
            >
              <Eye className="size-3.5" aria-hidden />
              Lihat profil publik
            </Link>
            <Link
              href="/account/settings"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold transition-colors hover:bg-muted"
            >
              <Settings className="size-3.5" aria-hidden />
              Pengaturan
            </Link>
          </div>
        </div>
      </header>

      <div className="mt-6 flex flex-col gap-10 md:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-12">
        <div className="flex flex-col gap-10">
          <section className="space-y-4">
            <SectionHeader title="Sedang membaca" href="/reading" cta="Jurnal bacaan" />
            {current.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-2">
                {current.map((r) => (
                  <BookCard key={r.id} reading={r} today={today} cover={<ReadingCover reading={r} />} />
                ))}
              </div>
            ) : (
              <Link
                href="/reading"
                className="flex items-center gap-4 rounded-2xl border border-dashed border-border p-5 transition-colors hover:bg-muted/50"
              >
                <BookOpenText className="size-8 shrink-0 text-primary/60" aria-hidden />
                <span className="text-sm text-muted-foreground">
                  Belum ada buku yang sedang dibaca. <span className="font-semibold text-primary">Mulai catat bacaanmu →</span>
                </span>
              </Link>
            )}
          </section>

          <section className="space-y-2">
            <SectionHeader title="Ulasan saya" href="/account/reviews" cta={`Semua (${allReviews.length})`} />
            {reviews.length > 0 ? (
              reviews.map((r) => <MyReviewRow key={r.id} review={r} />)
            ) : (
              <Link
                href="/editor"
                className="flex items-center gap-4 rounded-2xl border border-dashed border-border p-5 transition-colors hover:bg-muted/50"
              >
                <SquarePen className="size-8 shrink-0 text-primary/60" aria-hidden />
                <span className="text-sm text-muted-foreground">
                  Kamu belum menulis ulasan. <span className="font-semibold text-primary">Tulis ulasan pertamamu →</span>
                </span>
              </Link>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <StreakCard stats={stats} />
          <StatCards stats={stats} />
          <Heatmap cells={stats.heatmap} />
          <SignOutButton />
        </aside>
      </div>
    </div>
  );
}
