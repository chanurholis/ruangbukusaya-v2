// Indeks sampul RBS CDN untuk server: manifest diambil dari CDN (di-cache 1 jam), dengan cadangan
// salinan ter-commit di data/covers-manifest.snapshot.json bila CDN tidak bisa dihubungi (PRD T2 & T4).
import { cache } from "react";
import snapshot from "../../data/covers-manifest.snapshot.json";
import { CDN_BASE, MANIFEST_URLS, buildCoverIndex, coverKeyFromUrl, coverUrl, pickCover, type Cover, type CoverIndex, type Manifest } from "@/lib/cdn";
import { slugify } from "@/lib/slug";

/** Revalidasi manifest: entri baru di CDN tampil paling lama sejam kemudian, tanpa deploy. */
export const MANIFEST_REVALIDATE = 3600;

async function fetchManifest(): Promise<Manifest | null> {
  for (const url of MANIFEST_URLS) {
    try {
      const res = await fetch(url, {
        next: { revalidate: MANIFEST_REVALIDATE, tags: ["cdn-manifest"] },
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) continue;
      const json = (await res.json()) as Manifest;
      if (json && typeof json.files === "object") return json;
    } catch {
      // coba sumber berikutnya
    }
  }
  return null;
}

/** Satu indeks per render (React cache); fetch-nya sendiri di-cache Next selama MANIFEST_REVALIDATE detik. */
export const getCoverIndex = cache(async (): Promise<CoverIndex> => {
  const live = await fetchManifest();
  if (!live) console.warn("[sampul] manifest RBS CDN tidak bisa diambil; memakai data/covers-manifest.snapshot.json");
  return buildCoverIndex(live ?? (snapshot as unknown as Manifest));
});

const reported = new Set<string>();

/** Sampul untuk satu buku/ulasan, atau null (lalu dicatat sekali ke log agar kelihatan buku mana yang belum ada di CDN). */
export async function resolveCover(params: { bookSlug?: string | null; edition?: string | null; image?: string | null }): Promise<Cover | null> {
  const cover = pickCover(await getCoverIndex(), params);
  if (!cover && params.bookSlug && !reported.has(params.bookSlug)) {
    reported.add(params.bookSlug);
    console.info(`[sampul] belum ada di manifest RBS CDN: ${params.bookSlug}`);
  }
  return cover;
}

export type CoverRef = {
  /** Judul buku: untuk mencari sampul bila slug tidak ada, dan untuk sampul tipografis. */
  title: string;
  bookSlug?: string | null;
  /** books.cover_edition */
  edition?: string | null;
  /** reviews.cover_image */
  image?: string | null;
};

/** Sampul untuk satu buku/ulasan; slug buku dari tabel books, atau dari judul bila buku belum tertaut. */
export function findCover({ title, bookSlug, edition, image }: CoverRef) {
  return resolveCover({ bookSlug: bookSlug || slugify(title, ""), edition, image });
}

/** Sampul pilihan penulis ulasan → URL JPG kanonis di jsDelivr, hanya bila sampul itu ada di manifest dan milik buku
 *  yang diulas; selain itu null (= sampul buku otomatis). Server sumber kebenaran: URL dari klien tidak disimpan apa adanya. */
export async function canonicalCoverImage(url: string | null | undefined, bookTitle: string | null | undefined) {
  const key = coverKeyFromUrl(url);
  if (!key || !bookTitle) return null;
  const cover = (await getCoverIndex()).byKey.get(key);
  return cover && cover.bookSlug === slugify(bookTitle, "") ? coverUrl(cover, "jpg", CDN_BASE) : null;
}
