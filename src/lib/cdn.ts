// Sampul buku dari RBS CDN (repo datellmlab/rbs-cdn). Manifest CDN adalah sumber kebenaran: situs memetakan
// buku ke sampul lewat slug, jadi entri manifest baru langsung tampil tanpa perubahan kode.
// Modul ini murni (tanpa impor) agar bisa dipakai di server, di klien (editor) dan di scripts/check.mjs.

export const CDN_BASE = "https://cdn.jsdelivr.net/gh/datellmlab/rbs-cdn@main/public";
/** Proxy Vercel milik CDN: di sisi server ia sudah mencoba jsDelivr → Drive → VM. */
export const CDN_PROXY = "https://rbs-cdn.vercel.app/cdn";
/** Manifest: jsDelivr dulu, raw GitHub sebagai cadangan. */
export const MANIFEST_URLS = [
  "https://cdn.jsdelivr.net/gh/datellmlab/rbs-cdn@main/data/manifest.json",
  "https://raw.githubusercontent.com/datellmlab/rbs-cdn/main/data/manifest.json",
];

/** Satu entri `files` di manifest (hanya kolom yang dipakai situs). */
export type ManifestEntry = {
  slug: string;
  book_slug?: string;
  title: string;
  author?: string | null;
  source?: string | null;
  edition?: string | null;
  isbn?: string | null;
  publisher?: string | null;
  product_url?: string | null;
  width?: number;
  height?: number;
  trimmed_size?: [number, number];
  variants?: { cover_webp?: string; w400_webp?: string };
};

export type Manifest = { updated?: string; files: Record<string, ManifestEntry> };

/** Sampul satu edisi buku, sudah dirapikan untuk tampilan. Polos agar bisa dikirim ke komponen klien. */
export type Cover = {
  key: string; // slug CDN edisi ini, mis. "laskar-pelangi-alt"
  bookSlug: string; // slug buku di situs, mis. "laskar-pelangi"
  primary: boolean;
  title: string;
  author: string | null;
  edition: string | null; // tanpa catatan internal seperti "(primary)"
  publisher: string | null;
  source: string | null; // Periplus / Gramedia
  productUrl: string | null;
  isbn: string | null;
  width: number; // ukuran sampul setelah dipotong rapi (trimmed_size)
  height: number;
  file: string; // "covers/x.jpg": asli, untuk JSON-LD & gambar OG
  detail: string; // "covers/x-cover.webp": halaman detail
  card: string; // "covers/x-400.webp": kartu & thumbnail
};

export type CoverIndex = { byKey: Map<string, Cover>; byBook: Map<string, Cover[]>; all: Cover[] };

export type CoverVariant = "card" | "detail" | "jpg";

const https = (url: string | null | undefined) => (url && /^https:\/\//.test(url) ? url : null);

/** "Indonesian (primary)" → "Indonesian"; "Hujan …; edisi GPU lama tidak terdaftar" → bagian sebelum ";". */
export function cleanEdition(edition: string | null | undefined, source?: string | null) {
  if (!edition) return null;
  let text = edition.split(";")[0].replace(/\s*\(primary\)/gi, "");
  if (source) text = text.replace(`(${source})`, ""); // "(Gramedia)" sudah tertulis sebagai sumber
  return text.replace(/\s+/g, " ").trim() || null;
}

export function toCover(file: string, e: ManifestEntry): Cover | null {
  if (!e?.slug || !e.title || !/^covers\/[^/]+\.jpg$/.test(file)) return null;
  const base = file.slice(0, -".jpg".length);
  const [width, height] = e.trimmed_size ?? [e.width ?? 2, e.height ?? 3];
  const bookSlug = e.book_slug || e.slug.replace(/-alt\d*$/, "");
  return {
    key: e.slug,
    bookSlug,
    primary: e.slug === bookSlug,
    title: e.title,
    author: e.author || null,
    edition: cleanEdition(e.edition, e.source),
    publisher: e.publisher || null,
    source: e.source || null,
    productUrl: https(e.product_url),
    isbn: e.isbn || null,
    width,
    height,
    file,
    detail: e.variants?.cover_webp ?? `${base}-cover.webp`,
    card: e.variants?.w400_webp ?? `${base}-400.webp`,
  };
}

export function buildCoverIndex(manifest: Manifest | null | undefined): CoverIndex {
  const byKey = new Map<string, Cover>();
  const byBook = new Map<string, Cover[]>();
  for (const [file, entry] of Object.entries(manifest?.files ?? {})) {
    const cover = toCover(file, entry);
    if (!cover || byKey.has(cover.key)) continue;
    byKey.set(cover.key, cover);
    byBook.set(cover.bookSlug, [...(byBook.get(cover.bookSlug) ?? []), cover]);
  }
  // Edisi utama dulu, lalu urut slug agar pilihan edisi di editor stabil
  for (const list of byBook.values()) list.sort((a, b) => Number(b.primary) - Number(a.primary) || a.key.localeCompare(b.key));
  return { byKey, byBook, all: [...byKey.values()] };
}

/** Slug CDN dari URL sampul (jsDelivr, proxy, VM): ".../covers/bumi-manusia-cover.webp" → "bumi-manusia". */
export function coverKeyFromUrl(url: string | null | undefined) {
  const m = url?.match(/\/covers\/([a-z0-9-]+?)(?:-cover|-400)?\.(?:jpg|webp)(?:[?#].*)?$/);
  return m ? m[1] : null;
}

/** Edisi untuk ditampilkan: pilihan penulis ulasan → pilihan buku (`books.cover_edition`) → edisi utama. */
export function pickCover(
  index: CoverIndex,
  { bookSlug, edition, image }: { bookSlug?: string | null; edition?: string | null; image?: string | null }
): Cover | null {
  for (const key of [coverKeyFromUrl(image), edition]) {
    const cover = key ? index.byKey.get(key) : undefined;
    if (cover) return cover;
  }
  if (!bookSlug) return null;
  return index.byKey.get(bookSlug) ?? index.byBook.get(bookSlug)?.[0] ?? null;
}

/** Base URL CDN utama; bisa diganti lewat NEXT_PUBLIC_CDN_BASE tanpa mengubah komponen (PRD T2). */
export const cdnBase = () => process.env.NEXT_PUBLIC_CDN_BASE || CDN_BASE;

/** Urutan muat di browser: CDN utama, lalu proxy Vercel. */
export function coverSources(cover: Cover, variant: CoverVariant, base = cdnBase()): string[] {
  const path = variant === "card" ? cover.card : variant === "detail" ? cover.detail : cover.file;
  return [...new Set([`${base.replace(/\/+$/, "")}/${path}`, `${CDN_PROXY}/${path}`])];
}

export const coverUrl = (cover: Cover, variant: CoverVariant = "jpg", base = cdnBase()) => coverSources(cover, variant, base)[0];

export const coverAlt = (cover: Pick<Cover, "title" | "author">) =>
  `Cover buku ${cover.title}${cover.author ? ` karya ${cover.author}` : ""}`;

/** "Periplus — English translation (PRH SEA)": dipakai sebagai kredit "Cover: …" (PRD F4). */
export function coverCredit(cover: Pick<Cover, "source" | "edition" | "publisher">) {
  const head = [cover.source, cover.edition].filter(Boolean).join(" — ");
  const text = cover.publisher ? `${head} (${cover.publisher})` : head;
  return text || null;
}

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Pencarian sampul untuk editor: semua kata harus ada di judul atau penulis. */
export function searchCovers(covers: Cover[], query: string, limit = 24) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const hits = words.length
    ? covers.filter((c) => {
        const hay = fold(`${c.title} ${c.author ?? ""} ${c.bookSlug}`);
        return words.every((w) => hay.includes(w));
      })
    : covers;
  return hits.slice(0, limit);
}
