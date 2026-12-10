import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { BookPlus, Library, Quote } from "lucide-react";
import { getUser } from "@/lib/auth";
import { getLogs, getReadingStats, getReadings, today as getToday, type ReadingLog } from "@/lib/reading";
import { BookCard, Heatmap, StatCards, relativeDay } from "@/components/reading";
import { ReadingCover } from "@/components/book-cover";
import { formatDay } from "@/lib/utils";
import { BookActions, BookForm, DeleteLogButton, LogForm } from "./forms";

export const metadata: Metadata = { title: "Jurnal bacaan", robots: { index: false } };

function groupByDate(logs: ReadingLog[]) {
  const groups = new Map<string, ReadingLog[]>();
  for (const log of logs) groups.set(log.date, [...(groups.get(log.date) ?? []), log]);
  return [...groups];
}

function SectionTitle({ children, count }: { children: React.ReactNode; count?: number }) {
  return (
    <h2 className="flex items-baseline gap-2 text-lg font-extrabold tracking-tight md:text-xl">
      {children}
      {count !== undefined && <span className="text-sm font-semibold text-muted-foreground">{count}</span>}
    </h2>
  );
}

export default async function ReadingPage({ searchParams }: { searchParams: Promise<{ buku?: string }> }) {
  const user = await getUser();
  if (!user) redirect("/login?next=/reading");

  const today = getToday();
  const [readings, logs, { buku }] = await Promise.all([getReadings(user.id), getLogs(user.id), searchParams]);
  const stats = await getReadingStats(user.id, readings);
  const current = readings.filter((r) => r.status === "reading");
  const finished = readings.filter((r) => r.status === "finished");

  const addBook = (open: boolean) => (
    <details open={open} className="group rounded-2xl border border-dashed border-border bg-muted/30 open:border-solid open:bg-background">
      <summary className="flex cursor-pointer list-none items-center gap-2 p-4 text-sm font-semibold text-primary [&::-webkit-details-marker]:hidden">
        <BookPlus className="size-4" aria-hidden />
        Tambah buku ke rak
        <span className="ml-auto text-xs font-normal text-muted-foreground group-open:hidden">judul, penulis, halaman</span>
      </summary>
      <div className="px-4 pb-5">
        <BookForm today={today} />
      </div>
    </details>
  );

  return (
    <div className="site-container pt-8 md:pt-12">
      <header className="max-w-2xl">
        <p className="kicker text-primary">Jurnal bacaan</p>
        <h1 className="mt-1.5 text-[26px] font-extrabold leading-tight tracking-tight md:text-4xl">Bacaan {user.name.split(" ")[0]}</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground md:mt-2 md:text-base">
          Catat setiap sesi membaca, simpan kutipan dan pikiranmu, lalu lihat kebiasaan membacamu tumbuh.
        </p>
      </header>

      {/* Mobile: satu kolom berurutan (order); desktop: konten utama + sidebar */}
      <div className="mt-6 flex flex-col gap-8 md:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-12">
        <div className="contents lg:flex lg:flex-col lg:gap-10">
          <section id="catat" className="order-2 scroll-mt-24 rounded-3xl bg-gradient-to-br from-secondary to-secondary/30 p-5 md:p-6">
            <SectionTitle>Catat bacaan</SectionTitle>
            <p className="mt-1 text-sm text-muted-foreground">Apa yang kamu baca hari ini?</p>
            <div className="mt-4">
              {current.length > 0 ? (
                <LogForm key={buku} books={current} today={today} defaultBookId={current.some((b) => b.id === buku) ? buku : undefined} />
              ) : (
                <div className="flex items-center gap-3 rounded-2xl bg-background/70 p-4 text-sm text-muted-foreground">
                  <Library className="size-8 shrink-0 text-primary/60" aria-hidden />
                  Rak bacaanmu masih kosong. Tambahkan buku yang sedang kamu baca untuk mulai mencatat.
                </div>
              )}
            </div>
          </section>

          <section className="order-3 space-y-3">
            <SectionTitle count={current.length}>Sedang dibaca</SectionTitle>
            <div className="grid gap-3 md:grid-cols-2">
              {current.map((r) => (
                <BookCard key={r.id} reading={r} today={today} cover={<ReadingCover reading={r} />} actions={<BookActions book={r} today={today} />} />
              ))}
            </div>
            {addBook(current.length === 0)}
          </section>

          <section className="order-5 space-y-4">
            <SectionTitle count={logs.length}>Jurnal</SectionTitle>
            {logs.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Belum ada catatan. Sesi membaca yang kamu catat akan muncul di sini sebagai linimasa.
              </p>
            ) : (
              <ol className="relative ml-2 space-y-6 border-l-2 border-border pl-6">
                {groupByDate(logs).map(([date, items]) => (
                  <li key={date}>
                    <span className="absolute -left-[7px] mt-1 size-3 rounded-full border-2 border-background bg-primary" aria-hidden />
                    <p className="text-[13px] font-semibold">
                      {formatDay(date, true)}
                      <span className="font-normal text-muted-foreground"> · {relativeDay(date, today)}</span>
                    </p>
                    <ul className="mt-2 space-y-2">
                      {items.map((log) => (
                        <li key={log.id} className="flex gap-3 rounded-2xl border border-border bg-background p-3.5">
                          <ReadingCover reading={log} className="w-8 rounded" placeholderClassName="p-1 [&>span]:hidden" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start gap-2">
                              <p className="min-w-0 flex-1 text-sm font-semibold leading-snug">
                                {log.title}
                                {log.page && (
                                  <span className="ml-2 inline-block rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                                    hlm {log.page}
                                  </span>
                                )}
                              </p>
                              <DeleteLogButton id={log.id} />
                            </div>
                            {log.note && (
                              <blockquote className="mt-1.5 flex gap-2 font-serif text-[15px] leading-relaxed text-foreground/85">
                                <Quote className="mt-1 size-3.5 shrink-0 text-primary/50" aria-hidden />
                                <span className="whitespace-pre-line">{log.note}</span>
                              </blockquote>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <aside className="contents lg:sticky lg:top-24 lg:flex lg:flex-col lg:gap-6">
          <StatCards stats={stats} className="order-1" />
          <div className="order-4">
            <Heatmap cells={stats.heatmap} />
          </div>
          {finished.length > 0 && (
            <section className="order-6 space-y-3">
              <SectionTitle count={finished.length}>Selesai dibaca</SectionTitle>
              <div className="space-y-3">
                {finished.map((r) => (
                  <BookCard key={r.id} reading={r} today={today} cover={<ReadingCover reading={r} />} actions={<BookActions book={r} today={today} />} />
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
