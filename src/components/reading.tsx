import { BookCheck, CalendarDays, Flame, NotebookPen } from "lucide-react";
import { addDays, streakBadge, type HeatCell } from "@/lib/reading-stats";
import type { Reading, ReadingStats } from "@/lib/reading";
import { COVERS } from "@/lib/validation";
import { cn, formatDay } from "@/lib/utils";

// Warna sampul: pilihan pengguna, atau dari judul agar tiap buku tetap punya "identitas"
export const coverClasses: Record<(typeof COVERS)[number], string> = {
  biru: "from-sky-500 to-blue-700",
  nila: "from-indigo-400 to-indigo-700",
  hijau: "from-teal-400 to-emerald-700",
  jingga: "from-amber-400 to-orange-600",
  merah: "from-rose-400 to-pink-700",
  ungu: "from-violet-400 to-purple-700",
  emas: "from-yellow-300 to-amber-600",
  arang: "from-slate-500 to-slate-800",
};

function hash(text: string) {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

export function BookCover({ title, color, className }: { title: string; color?: string | null; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative flex w-12 shrink-0 items-end overflow-hidden rounded-md bg-gradient-to-br p-1.5 shadow-md shadow-black/10",
        "aspect-[2/3] before:absolute before:inset-y-0 before:left-1 before:w-px before:bg-white/25",
        coverClasses[color as keyof typeof coverClasses] ?? coverClasses[COVERS[hash(title) % COVERS.length]],
        className
      )}
    >
      <span className="line-clamp-3 text-[7px] font-bold uppercase leading-tight text-white/90">{title}</span>
    </div>
  );
}

export function relativeDay(day: string, today: string) {
  if (day === today) return "hari ini";
  if (day === addDays(today, -1)) return "kemarin";
  const diff = Math.round((Date.parse(today) - Date.parse(day)) / 86_400_000);
  return diff < 7 ? `${diff} hari lalu` : formatDay(day);
}

export function progressOf(r: Reading) {
  if (r.status === "finished") return 100;
  if (!r.total_pages || !r.last_page) return 0;
  return Math.min(100, Math.round((r.last_page / r.total_pages) * 100));
}

export function BookCard({
  reading: r,
  today,
  actions,
}: {
  reading: Reading;
  today: string;
  actions?: React.ReactNode;
}) {
  const pct = progressOf(r);
  return (
    <article className="flex gap-4 rounded-2xl border border-border bg-background p-4 transition-shadow hover:shadow-md hover:shadow-black/5">
      <BookCover title={r.title} color={r.cover} className="w-14" />
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 font-bold leading-snug tracking-tight">{r.title}</h3>
        {r.author && <p className="truncate text-sm text-muted-foreground">{r.author}</p>}

        <div className="mt-3">
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-medium text-foreground/80">
              {r.last_page
                ? `Hlm ${r.last_page}${r.total_pages ? ` dari ${r.total_pages}` : ""}`
                : r.total_pages
                  ? `${r.total_pages} halaman`
                  : "Belum ada catatan halaman"}
            </span>
            {r.total_pages && <span className="font-semibold tabular-nums text-primary">{pct}%</span>}
          </div>
          {r.total_pages && (
            <div
              className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progres membaca ${r.title}`}
            >
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
            </div>
          )}
        </div>

        <p className="mt-2 text-xs text-muted-foreground">
          {r.status === "finished" && r.finished_on
            ? `Selesai ${formatDay(r.finished_on)}`
            : r.last_read
              ? `Terakhir dibaca ${relativeDay(r.last_read, today)}`
              : `Mulai ${formatDay(r.started_on)}`}
          {r.log_count > 0 && ` · ${r.log_count} sesi`}
        </p>
        {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
      </div>
    </article>
  );
}

export function StatCards({ stats, className }: { stats: ReadingStats; className?: string }) {
  const tiles = [
    {
      icon: Flame,
      value: stats.streak,
      label: "hari beruntun",
      hint: stats.readToday
        ? "Sudah membaca hari ini ✓"
        : stats.streak > 0
          ? "Baca hari ini agar tidak putus!"
          : `Rekor terbaik: ${stats.longest} hari`,
      accent: stats.streak > 0 ? "text-orange-500 bg-orange-50" : "text-muted-foreground bg-muted",
    },
    { icon: CalendarDays, value: stats.daysThisYear, label: "hari membaca", hint: "tahun ini", accent: "text-primary bg-secondary" },
    { icon: BookCheck, value: stats.finishedThisYear, label: "buku selesai", hint: "tahun ini", accent: "text-emerald-600 bg-emerald-50" },
    { icon: NotebookPen, value: stats.sessions, label: "sesi tercatat", hint: "sepanjang waktu", accent: "text-violet-600 bg-violet-50" },
  ];
  return (
    <div className={cn("grid grid-cols-2 gap-3", className)}>
      {tiles.map(({ icon: Icon, value, label, hint, accent }) => (
        <div key={label} className="rounded-2xl border border-border bg-background p-3.5 md:p-4">
          <div className="flex items-center gap-2.5">
            <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", accent)}>
              <Icon className="size-4" aria-hidden />
            </span>
            <p className="text-2xl font-extrabold tabular-nums tracking-tight">{value}</p>
          </div>
          <p className="mt-2 text-[13px] font-semibold leading-tight">{label}</p>
          <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{hint}</p>
        </div>
      ))}
    </div>
  );
}

const levels = ["bg-muted", "bg-primary/30", "bg-primary/60", "bg-primary"];

export function Heatmap({ cells }: { cells: HeatCell[] }) {
  const active = cells.filter((c) => c.count > 0).length;
  return (
    <section className="rounded-2xl border border-border bg-background p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-bold">Aktivitas membaca</h2>
        <span className="text-xs text-muted-foreground">{active} hari · 20 minggu</span>
      </div>
      <div className="mt-3 grid auto-cols-fr grid-flow-col grid-rows-7 gap-[3px]" role="img" aria-label={`${active} hari membaca dalam 20 minggu terakhir`}>
        {cells.map((c) => (
          <span
            key={c.day}
            title={c.count >= 0 ? `${formatDay(c.day, true)}: ${c.count ? `${c.count} sesi` : "tidak membaca"}` : undefined}
            className={cn("aspect-square rounded-[3px]", c.count < 0 ? "invisible" : levels[Math.min(c.count, 3)])}
          />
        ))}
      </div>
      <div className="mt-3 flex items-center justify-end gap-1 text-[11px] text-muted-foreground">
        Jarang
        {levels.map((l) => (
          <span key={l} className={cn("size-2.5 rounded-[3px]", l)} />
        ))}
        Sering
      </div>
    </section>
  );
}

/** Lencana streak yang seru + deretan 7 hari terakhir (🔥 = membaca). */
export function StreakCard({ stats, className }: { stats: ReadingStats; className?: string }) {
  const badge = streakBadge(stats.streak, stats.longest);
  const week = stats.heatmap.filter((c) => c.count >= 0).slice(-7);
  const today = week.at(-1)?.day;
  const hot = stats.streak >= 2;
  return (
    <section
      className={cn(
        "rounded-2xl border p-5",
        hot ? "border-orange-200 bg-gradient-to-br from-orange-50 via-amber-50 to-background" : "border-border bg-background",
        className
      )}
    >
      <div className="flex items-center gap-4">
        <span className={cn("text-5xl leading-none", stats.streak > 0 && "animate-wiggle")} aria-hidden>
          {badge.emoji}
        </span>
        <div className="min-w-0">
          <p className="text-lg font-extrabold leading-tight tracking-tight">{badge.title}</p>
          <p className="mt-0.5 text-sm leading-snug text-muted-foreground">{badge.desc}</p>
        </div>
      </div>
      <ol className="mt-4 grid grid-cols-7 gap-1.5 text-center" aria-label="Tujuh hari terakhir">
        {week.map((c) => (
          <li key={c.day}>
            <span className={cn("block text-[11px] font-medium text-muted-foreground", c.day === today && "text-foreground")}>
              {new Date(`${c.day}T00:00:00Z`).toLocaleDateString("id-ID", { weekday: "short", timeZone: "UTC" })}
            </span>
            <span
              className={cn(
                "mt-1 flex aspect-square items-center justify-center rounded-full text-base",
                c.count > 0 ? "bg-white shadow-sm shadow-orange-200" : "bg-black/[0.04]",
                c.day === today && "ring-2 ring-primary/40"
              )}
              title={`${formatDay(c.day, true)}: ${c.count > 0 ? "membaca" : "tidak membaca"}`}
            >
              {c.count > 0 ? "🔥" : ""}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
