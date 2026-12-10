import { db } from "@/lib/db";
import { currentStreak, heatmap, longestStreak } from "@/lib/reading-stats";
import { jakartaNow } from "@/lib/utils";

export type Reading = {
  id: string;
  title: string;
  author: string | null;
  cover: string | null; // warna sampul tipografis
  book_slug: string | null; // dari tabel books: untuk sampul RBS CDN
  book_cover_edition: string | null;
  total_pages: number | null;
  status: "reading" | "finished";
  started_on: string;
  finished_on: string | null;
  last_page: number | null;
  last_read: string | null;
  log_count: number;
};

export type ReadingLog = {
  id: string;
  reading_id: string;
  date: string;
  page: number | null;
  note: string | null;
  title: string;
  author: string | null;
  cover: string | null;
  book_slug: string | null;
  book_cover_edition: string | null;
};

export const today = () => jakartaNow().slice(0, 10);

// Slug & edisi sampul buku dari tabel books (rak bacaan tertaut lewat book_id), untuk sampul RBS CDN.
const BOOK_COVER_COLUMNS = `(select b.slug from books b where b.id = r.book_id) as book_slug,
            (select b.cover_edition from books b where b.id = r.book_id) as book_cover_edition`;

export async function getReadings(userId: string): Promise<Reading[]> {
  if (!db) return [];
  const { rows } = await db.query<Reading>(
    `select r.id, r.title, r.author, r.cover, ${BOOK_COVER_COLUMNS}, r.total_pages, r.status, r.started_on, r.finished_on,
            max(l.page) as last_page, max(l.date) as last_read, count(l.id)::int as log_count
       from readings r left join reading_logs l on l.reading_id = r.id
      where r.user_id = $1
      group by r.id
      order by coalesce(r.finished_on, max(l.date), r.started_on) desc, r.created_at desc`,
    [userId]
  );
  return rows;
}

export async function getLogs(userId: string, limit = 60): Promise<ReadingLog[]> {
  if (!db) return [];
  const { rows } = await db.query<ReadingLog>(
    `select l.id, l.reading_id, l.date, l.page, l.note, r.title, r.author, r.cover, ${BOOK_COVER_COLUMNS}
       from reading_logs l join readings r on r.id = l.reading_id
      where l.user_id = $1
      order by l.date desc, l.created_at desc
      limit $2`,
    [userId, limit]
  );
  return rows;
}

/** Statistik untuk kartu & heatmap: streak, hari membaca tahun ini, buku selesai tahun ini. */
export async function getReadingStats(userId: string, readings: Reading[]) {
  const now = today();
  const rows = db
    ? (
        await db.query<{ date: string; count: number }>(
          "select date, count(*)::int as count from reading_logs where user_id = $1 group by date",
          [userId]
        )
      ).rows
    : [];
  const counts = new Map(rows.map((r) => [r.date, r.count]));
  const days = new Set(counts.keys());
  const year = now.slice(0, 4);
  return {
    streak: currentStreak(days, now),
    longest: longestStreak(days),
    readToday: days.has(now),
    daysThisYear: [...days].filter((d) => d.startsWith(year)).length,
    finishedThisYear: readings.filter((r) => r.finished_on?.startsWith(year)).length,
    sessions: rows.reduce((sum, r) => sum + r.count, 0),
    heatmap: heatmap(counts, now),
  };
}

export type ReadingStats = Awaited<ReturnType<typeof getReadingStats>>;
