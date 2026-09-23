import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** `date` is the reviews.date text column ("YYYY-MM-DD HH:mm"). */
export function formatDate(date: string, withTime = false) {
  const d = new Date(date)
  const day = d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
  return withTime ? `${day}, ${d.toTimeString().slice(0, 5)}` : day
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
