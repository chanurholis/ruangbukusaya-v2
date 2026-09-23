// Fungsi murni untuk statistik tracker bacaan. Tanggal selalu string "YYYY-MM-DD".

export function addDays(day: string, n: number) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Hari berturut-turut membaca sampai hari ini (atau kemarin, jika hari ini belum). */
export function currentStreak(days: Set<string>, today: string) {
  let d = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export function longestStreak(days: Set<string>) {
  let best = 0;
  for (const d of days) {
    if (days.has(addDays(d, -1))) continue; // bukan awal rangkaian
    let n = 1;
    while (days.has(addDays(d, n))) n++;
    best = Math.max(best, n);
  }
  return best;
}

export type HeatCell = { day: string; count: number };

/** Grid `weeks` kolom × 7 baris (Senin di atas); kolom terakhir memuat hari ini. Hari depan: count -1. */
export function heatmap(counts: Map<string, number>, today: string, weeks = 20): HeatCell[] {
  const monday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  const start = addDays(today, -(weeks - 1) * 7 - monday);
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const day = addDays(start, i);
    return { day, count: day > today ? -1 : (counts.get(day) ?? 0) };
  });
}

export type StreakBadge = { emoji: string; title: string; desc: string };

/** Lencana lucu sesuai streak saat ini (dan rekor, untuk yang sedang rehat). */
export function streakBadge(streak: number, longest: number): StreakBadge {
  if (streak >= 30) return { emoji: "👑", title: "Kutu buku sejati", desc: `${streak} hari tanpa absen. Luar biasa!` };
  if (streak >= 14) return { emoji: "🚀", title: "Tak terbendung", desc: `${streak} hari beruntun membaca.` };
  if (streak >= 7) return { emoji: "⚡", title: "Seminggu penuh!", desc: `${streak} hari beruntun, kebiasaan mulai terbentuk.` };
  if (streak >= 2) return { emoji: "🔥", title: `${streak} hari beruntun`, desc: "Apinya menyala, jangan sampai padam!" };
  if (streak === 1) return { emoji: "🌱", title: "Baru mulai", desc: "Satu hari membaca. Besok lanjut lagi?" };
  if (longest > 0) return { emoji: "😴", title: "Sedang rehat", desc: `Rekor terbaik ${longest} hari beruntun.` };
  return { emoji: "📚", title: "Belum mulai", desc: "Belum ada catatan bacaan." };
}
