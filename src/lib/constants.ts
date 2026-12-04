export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://ruangbukusaya.blog").replace(/\/+$/, "");
export const SITE_NAME = "Ruang Buku Saya";
export const SITE_DESCRIPTION =
  "Kumpulan ulasan dan catatan kritis atas karya sastra dan buku pilihan.";

/**
 * Gambar bagikan default (app/opengraph-image.tsx). Pasang hanya di halaman yang menimpa `openGraph` tanpa file
 * opengraph-image sendiri: gambar dari metadata mengalahkan file opengraph-image di segmen yang sama.
 */
export const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: SITE_NAME };

/** Bagian openGraph yang sama di semua halaman. `openGraph` di metadata halaman menimpa milik layout sepenuhnya, jadi sebarkan ini. */
export const OG_BASE = { siteName: SITE_NAME, locale: "id_ID" } as const;

/** Tautan RSS, untuk `alternates.types` di metadata. */
export const FEED_TYPES = { "application/rss+xml": [{ url: "/feed.xml", title: `${SITE_NAME} — Ulasan terbaru` }] };
