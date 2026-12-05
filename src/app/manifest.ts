import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/constants";

// Bisa dipasang ke layar utama: jurnal bacaan jadi satu ketukan. Ulasan yang pernah dibuka tetap bisa dibaca offline (public/sw.js).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "Ruang Buku",
    description: SITE_DESCRIPTION,
    lang: "id",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    categories: ["books", "education", "lifestyle"],
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Catat bacaan", url: "/reading#catat" },
      { name: "Tulis ulasan", url: "/editor" },
      { name: "Arsip ulasan", url: "/reviews" },
    ],
  };
}
