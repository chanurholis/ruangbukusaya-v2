import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const STAMP = /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?/

/** `date` is the reviews.date text column ("YYYY-MM-DD HH:mm", Jakarta). Parsed by hand so the server's timezone never shifts it. */
export function formatDate(date: string, withTime = false) {
  const m = STAMP.exec(date)
  if (!m) return date
  const day = formatDay(m[1])
  return withTime && m[2] ? `${day}, ${m[2]}` : day
}

/** reviews.date ("YYYY-MM-DD HH:mm", Jakarta) → ISO 8601 with offset, for metadata, JSON-LD and the sitemap. */
export function jakartaIso(date: string) {
  const m = STAMP.exec(date)
  return m ? `${m[1]}T${m[2] ?? "00:00"}:00+07:00` : undefined
}

/** Waktu sekarang di Jakarta, "YYYY-MM-DD HH:mm" (format kolom reviews.date). */
export function jakartaNow() {
  return new Date().toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 16)
}

/** Tanggal "YYYY-MM-DD" → "Kamis, 24 Sep 2026" (atau tanpa hari). */
export function formatDay(day: string, withWeekday = false) {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("id-ID", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withWeekday && { weekday: "long" }),
  })
}

/** Lama baca dari jumlah kata (±200 kata per menit). */
export const readMinutes = (words: number) => Math.max(1, Math.ceil(words / 200))
