import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BookCheck, CalendarDays, PenLine } from "lucide-react";
import { db } from "@/lib/db";
import { getUserReviews } from "@/lib/reviews";
import { getReadingStats, getReadings, today as getToday } from "@/lib/reading";
import { Avatar } from "@/components/avatar";
import { BookCard, Heatmap, StreakCard, relativeDay } from "@/components/reading";
import { ReadingCover } from "@/components/book-cover";
import { ReviewList } from "@/components/review-item";
import { JsonLd } from "@/components/json-ld";
import { OG_BASE, OG_IMAGE, SITE_NAME } from "@/lib/constants";
import { profileLd } from "@/lib/seo";

export const revalidate = 60;

// Dirender saat pertama dibuka lalu di-cache (ISR); lihat reviews/[slug]/page.tsx
export function generateStaticParams() {
  return [];
}

type PublicUser = {
  id: string;
  name: string;
  username: string;
  avatar: string | null;
  status: string | null;
  status_updated_at: Date | null;
  createdAt: Date;
  journal_public: boolean;
  review_count: number;
};

const getProfile = cache(async (username: string) => {
  if (!db) return null;
  const { rows } = await db.query<PublicUser>(
    `select id, name, username, avatar, status, status_updated_at, "createdAt", journal_public,
            (select count(*) from reviews where user_id = u.id)::int as review_count
       from "user" u where username = $1`,
    [username]
  );
  return rows[0] ?? null;
});

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const user = await getProfile((await params).username);
  if (!user) return { title: "Profil tidak ditemukan", robots: { index: false } };
  const url = `/author/${user.username}`;
  const title = `${user.name} — Profil Pembaca`;
  const description = user.status ?? `Ulasan buku dan jurnal bacaan ${user.name} di ${SITE_NAME}.`;
  return {
    title,
    description,
    alternates: { canonical: url },
    // Profil tanpa ulasan terlalu tipis untuk mesin pencari
    robots: user.review_count ? undefined : { index: false, follow: true },
    openGraph: { ...OG_BASE, type: "profile", title, description, url, username: user.username, images: [OG_IMAGE] },
  };
}

function SectionTitle({ children, count }: { children: React.ReactNode; count: number }) {
  return (
    <h2 className="flex items-baseline gap-2 text-lg font-extrabold tracking-tight md:text-xl">
      {children}
      <span className="text-sm font-semibold text-muted-foreground">{count}</span>
    </h2>
  );
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const user = await getProfile((await params).username);
  if (!user) notFound();

  const today = getToday();
  const journal = user.journal_public;
  const [readings, reviews] = await Promise.all([journal ? getReadings(user.id) : [], getUserReviews(user.id)]);
  const stats = journal ? await getReadingStats(user.id, readings) : null;
  const current = readings.filter((r) => r.status === "reading");
  const firstName = user.name.split(" ")[0];
  const statusDay = user.status_updated_at
    ? new Date(user.status_updated_at).toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" })
    : null;
  const joined = new Date(user.createdAt).toLocaleDateString("id-ID", { month: "long", year: "numeric" });

  const facts = [
    { icon: PenLine, value: reviews.length, label: "ulasan" },
    ...(stats
      ? [
          { icon: BookCheck, value: readings.filter((r) => r.status === "finished").length, label: "buku selesai" },
          { icon: CalendarDays, value: stats.daysThisYear, label: "hari membaca tahun ini" },
        ]
      : []),
  ];

  return (
    <div className="site-container pt-8 md:pt-12">
      <JsonLd data={profileLd(user)} />
      <header className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-start md:gap-7 md:pb-8">
        <Avatar name={user.name} emoji={user.avatar} className="size-20 text-4xl shadow-lg shadow-primary/15 md:size-24 md:text-5xl" />
        <div className="min-w-0 flex-1">
          <p className="kicker text-primary">Profil pembaca</p>
          <h1 className="mt-1 text-[28px] font-extrabold leading-tight tracking-tight md:text-4xl">{user.name}</h1>
          <p className="kicker mt-1.5">Bergabung {joined}</p>

          {user.status && (
            <div className="mt-4 max-w-xl">
              {/* Gelembung status */}
              <p className="relative inline-block rounded-2xl rounded-tl-sm bg-secondary px-4 py-2.5 text-[15px] leading-relaxed text-secondary-foreground">
                {user.status}
              </p>
              {statusDay && <p className="mt-1 pl-1 text-xs text-muted-foreground">Status diperbarui {relativeDay(statusDay, today)}</p>}
            </div>
          )}

          <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {facts.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-1.5 text-sm">
                <Icon className="size-4 text-primary" aria-hidden />
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="font-extrabold tabular-nums">{value}</span> <span className="text-muted-foreground">{label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div
        className={
          stats
            ? "mt-6 flex flex-col gap-10 md:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-12"
            : "mt-6 md:mt-8 md:max-w-3xl"
        }
      >
        {stats && (
          <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:order-2">
            <StreakCard stats={stats} />
            <Heatmap cells={stats.heatmap} />
          </aside>
        )}

        <div className="flex flex-col gap-10 lg:order-1">
          {stats && (
            <section className="space-y-4">
              <SectionTitle count={current.length}>Sedang membaca</SectionTitle>
              {current.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {current.map((r) => (
                    <BookCard key={r.id} reading={r} today={today} cover={<ReadingCover reading={r} />} />
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground">
                  {firstName} belum mencatat buku yang sedang dibaca.
                </p>
              )}
            </section>
          )}

          <section>
            <SectionTitle count={reviews.length}>Ulasan terbaru</SectionTitle>
            {reviews.length > 0 ? (
              <ReviewList reviews={reviews} grid={false} />
            ) : (
              <p className="mt-4 rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground">
                {firstName} belum menerbitkan ulasan.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
