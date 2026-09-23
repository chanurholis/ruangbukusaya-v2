// Cek cepat logika murni: `npm run check` (Node 23.6+ menjalankan .ts langsung)
import assert from "node:assert/strict";
import { addDays, currentStreak, longestStreak, heatmap, streakBadge } from "../src/lib/reading-stats.ts";
import { validateReview, validateLog, validateRegister, toPositiveInt, isValid } from "../src/lib/validation.ts";

assert.equal(addDays("2026-02-28", 1), "2026-03-01");
assert.equal(addDays("2026-01-01", -1), "2025-12-31");

const days = new Set(["2026-09-24", "2026-09-23", "2026-09-22", "2026-09-10", "2026-09-11"]);
assert.equal(currentStreak(days, "2026-09-24"), 3);
assert.equal(currentStreak(days, "2026-09-25"), 3, "hari ini belum baca: streak kemarin tetap dihitung");
assert.equal(currentStreak(days, "2026-09-26"), 0);
assert.equal(longestStreak(days), 3);
assert.equal(longestStreak(new Set()), 0);

const cells = heatmap(new Map([["2026-09-24", 2]]), "2026-09-24", 4); // Kamis
assert.equal(cells.length, 28);
assert.equal(cells[0].day, "2026-08-31"); // Senin, 3 minggu + 3 hari sebelumnya
assert.equal(cells.find((c) => c.day === "2026-09-24").count, 2);
assert.equal(cells.at(-1).count, -1); // Minggu depan belum terjadi

assert.equal(toPositiveInt(""), null);
assert.equal(toPositiveInt("12"), 12);
assert.ok(Number.isNaN(toPositiveInt("1.5")));

const words = (n) => `<p>${"kata ".repeat(n)}</p>`;
const review = { title: "Judul yang cukup", excerpt: "Ringkas", content: words(30), category: "", book_title: "", book_author: "" };
assert.ok(isValid(validateReview(review)));
assert.match(validateReview({ ...review, content: words(3) }).content, /minimal 30 kata \(sekarang 3\)/);
assert.equal(validateReview({ ...review, title: "  " }).title, "Judul wajib diisi.");

const log = { reading_id: "x", date: "2026-09-24", page: "120", note: "" };
assert.ok(isValid(validateLog(log, "2026-09-24", 300)));
assert.ok(validateLog({ ...log, date: "2026-09-25" }, "2026-09-24").date);
assert.ok(validateLog({ ...log, page: "301" }, "2026-09-24", 300).page);
assert.ok(validateLog({ ...log, page: "abc" }, "2026-09-24").page);

assert.ok(validateRegister({ name: "A", email: "x@y", password: "123" }).password);
assert.ok(validateRegister({ name: "A", email: "x@y", password: "123" }).email);

assert.equal(streakBadge(2, 2).emoji, "🔥");
assert.equal(streakBadge(7, 7).emoji, "⚡");
assert.equal(streakBadge(0, 5).emoji, "😴");
assert.equal(streakBadge(0, 0).emoji, "📚");
assert.equal(streakBadge(31, 31).emoji, "👑");

console.log("check OK");
