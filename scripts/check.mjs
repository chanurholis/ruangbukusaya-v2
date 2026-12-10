// Cek cepat logika murni: `npm run check` (Node 23.6+ menjalankan .ts langsung)
import assert from "node:assert/strict";
import { addDays, currentStreak, longestStreak, heatmap, streakBadge } from "../src/lib/reading-stats.ts";
import {
  validateReview,
  validateLog,
  validateRegister,
  validateName,
  validatePasswordChange,
  validateDeleteAccount,
  DELETE_PHRASE,
  toPositiveInt,
  isValid,
} from "../src/lib/validation.ts";
import { formatDate, jakartaIso, readMinutes } from "../src/lib/utils.ts";
import { slugify } from "../src/lib/slug.ts";
import { sniffImage } from "../src/lib/image-type.ts";
import { readFileSync } from "node:fs";
import {
  buildCoverIndex,
  cleanEdition,
  coverAlt,
  coverCredit,
  coverKeyFromUrl,
  coverSources,
  pickCover,
  searchCovers,
  CDN_PROXY,
} from "../src/lib/cdn.ts";
import { COVER_URL } from "../src/lib/validation.ts";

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
const review = { title: "Judul yang cukup", excerpt: "Ringkas", content: words(30), category: "", book_title: "", book_author: "", rating: "" };
assert.ok(isValid(validateReview(review)));
assert.ok(isValid(validateReview({ ...review, rating: "5" })));
assert.ok(validateReview({ ...review, rating: "6" }).rating);
assert.ok(validateReview({ ...review, rating: "4.5" }).rating);
assert.match(validateReview({ ...review, content: words(3) }).content, /minimal 30 kata \(sekarang 3\)/);
assert.equal(validateReview({ ...review, title: "  " }).title, "Judul wajib diisi.");

const log = { reading_id: "x", date: "2026-09-24", page: "120", note: "" };
assert.ok(isValid(validateLog(log, "2026-09-24", 300)));
assert.ok(validateLog({ ...log, date: "2026-09-25" }, "2026-09-24").date);
assert.ok(validateLog({ ...log, page: "301" }, "2026-09-24", 300).page);
assert.ok(validateLog({ ...log, page: "abc" }, "2026-09-24").page);

assert.ok(validateRegister({ name: "A", email: "x@y", password: "123" }).password);
assert.ok(validateRegister({ name: "A", email: "x@y", password: "123" }).email);

assert.ok(validateName({ name: " " }).name);
assert.ok(isValid(validateName({ name: "Dimas" })));
assert.match(validatePasswordChange({ currentPassword: "rahasia123", newPassword: "rahasia123" }).newPassword, /berbeda/);
assert.ok(validatePasswordChange({ currentPassword: "", newPassword: "123" }).currentPassword);
assert.ok(isValid(validatePasswordChange({ currentPassword: "lama12345", newPassword: "baru12345" })));
assert.ok(validateDeleteAccount({ confirm: "hapus" }).confirm);
assert.ok(isValid(validateDeleteAccount({ confirm: ` ${DELETE_PHRASE.toUpperCase()} ` })));

// Tanggal reviews.date (Jakarta) tidak bergeser oleh zona waktu server
assert.equal(formatDate("2025-08-03 23:55", true), "3 Agu 2025, 23:55");
assert.equal(formatDate("2025-08-03 23:55"), "3 Agu 2025");
assert.equal(jakartaIso("2025-08-03 23:55"), "2025-08-03T23:55:00+07:00");
assert.equal(new Date(jakartaIso("2025-08-03 23:55")).toISOString(), "2025-08-03T16:55:00.000Z");
assert.equal(jakartaIso("bukan tanggal"), undefined);
assert.equal(readMinutes(0), 1);
assert.equal(readMinutes(401), 3);

assert.equal(streakBadge(2, 2).emoji, "🔥");
assert.equal(streakBadge(7, 7).emoji, "⚡");
assert.equal(streakBadge(0, 5).emoji, "😴");
assert.equal(streakBadge(0, 0).emoji, "📚");
assert.equal(streakBadge(31, 31).emoji, "👑");

// slug (dipakai URL ulasan, buku & kategori)
assert.equal(slugify("Fiksi Sejarah"), "fiksi-sejarah");
assert.equal(slugify("Café Kopi: Seri #2!"), "cafe-kopi-seri-2");
assert.equal(slugify("???", "lainnya"), "lainnya");

// tanda tangan file gambar
const bytes = (...a) => new Uint8Array(a.flatMap((x) => (typeof x === "string" ? [...x].map((c) => c.charCodeAt(0)) : x)));
assert.equal(sniffImage(bytes([0xff, 0xd8, 0xff, 0xe0])), "jpg");
assert.equal(sniffImage(bytes([0x89], "PNG", [0x0d, 0x0a, 0x1a, 0x0a])), "png");
assert.equal(sniffImage(bytes("GIF89a")), "gif");
assert.equal(sniffImage(bytes("RIFF", [0, 0, 0, 0], "WEBPVP8 ")), "webp");
assert.equal(sniffImage(bytes("<svg onload=alert(1)>")), null);
assert.equal(sniffImage(bytes("RIFF", [0, 0, 0, 0], "WAVE")), null);

// sampul RBS CDN (dari snapshot manifest yang ter-commit)
const snapshot = JSON.parse(readFileSync(new URL("../data/covers-manifest.snapshot.json", import.meta.url), "utf8"));
const covers = buildCoverIndex(snapshot);
assert.ok(covers.all.length >= 20, "snapshot manifest berisi sampul");
assert.deepEqual(
  covers.byBook.get("laskar-pelangi").map((c) => c.key),
  ["laskar-pelangi", "laskar-pelangi-alt"],
  "edisi utama dulu"
);
const lp = covers.byKey.get("laskar-pelangi");
assert.equal(lp.primary, true);
assert.equal(lp.edition, "Indonesian");
assert.deepEqual([lp.width, lp.height], [326, 500], "ukuran dari trimmed_size");
assert.equal(lp.card, "covers/laskar-pelangi-400.webp");
assert.equal(cleanEdition("Indonesian reissue Sabak Grip (Gramedia); edisi GPU lama tidak terdaftar", "Gramedia"), "Indonesian reissue Sabak Grip");
assert.equal(coverAlt(lp), "Cover buku Laskar Pelangi karya Andrea Hirata");
assert.equal(coverCredit(lp), "Periplus — Indonesian (Bentang Pustaka)");
assert.equal(coverCredit(covers.byKey.get("laskar-pelangi-alt")), "Periplus — English", "tanpa penerbit");

const jsd = "https://cdn.jsdelivr.net/gh/datellmlab/rbs-cdn@main/public/covers/laskar-pelangi-alt.jpg";
assert.equal(coverKeyFromUrl(jsd), "laskar-pelangi-alt");
assert.equal(coverKeyFromUrl(`${CDN_PROXY}/covers/bumi-manusia-cover.webp`), "bumi-manusia");
assert.equal(coverKeyFromUrl("https://x.test/covers/hujan-400.webp?v=2"), "hujan");
assert.equal(coverKeyFromUrl("https://x.test/gambar/hujan.png"), null);
assert.equal(coverKeyFromUrl(null), null);
assert.ok(COVER_URL.test(jsd) && !COVER_URL.test("https://x.test/covers/a.png") && !COVER_URL.test("http://x.test/covers/a.jpg"));

assert.equal(pickCover(covers, { bookSlug: "laskar-pelangi" }).key, "laskar-pelangi");
assert.equal(pickCover(covers, { bookSlug: "laskar-pelangi", edition: "laskar-pelangi-alt" }).key, "laskar-pelangi-alt", "edisi pilihan buku");
assert.equal(pickCover(covers, { bookSlug: "laskar-pelangi", edition: "laskar-pelangi", image: jsd }).key, "laskar-pelangi-alt", "pilihan penulis menang");
assert.equal(pickCover(covers, { bookSlug: "laskar-pelangi", edition: "tidak-ada" }).key, "laskar-pelangi", "edisi tak dikenal → utama");
assert.equal(pickCover(covers, { bookSlug: "buku-tanpa-sampul" }), null);
assert.deepEqual(coverSources(lp, "card", "https://cdn.test/"), ["https://cdn.test/covers/laskar-pelangi-400.webp", `${CDN_PROXY}/covers/laskar-pelangi-400.webp`]);
assert.ok(searchCovers(covers.all, "EKA kurniawan").some((c) => c.key === "cantik-itu-luka"), "cari penulis, tanpa peka huruf besar");
assert.equal(searchCovers(covers.all, "laskar xyz").length, 0, "semua kata harus cocok");

assert.ok(isValid(validateReview({ ...review, cover_image: jsd })));
assert.ok(validateReview({ ...review, cover_image: "https://x.test/a.png" }).cover_image);

console.log("check OK");
