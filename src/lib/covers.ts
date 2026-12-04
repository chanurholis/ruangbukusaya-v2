import { COVERS } from "@/lib/validation";

export type CoverKey = (typeof COVERS)[number];

/** Gradien sampul (dari → ke) dalam hex, untuk gambar OG; kelas Tailwind-nya di components/reading.tsx. */
export const coverHex: Record<CoverKey, [string, string]> = {
  biru: ["#0ea5e9", "#1d4ed8"],
  nila: ["#818cf8", "#4338ca"],
  hijau: ["#2dd4bf", "#047857"],
  jingga: ["#fbbf24", "#ea580c"],
  merah: ["#fb7185", "#be185d"],
  ungu: ["#a78bfa", "#7e22ce"],
  emas: ["#fde047", "#d97706"],
  arang: ["#64748b", "#1e293b"],
};

function hash(text: string) {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** Warna sampul: pilihan pengguna, atau dari judul agar tiap buku tetap punya "identitas". */
export function coverOf(title: string, color?: string | null): CoverKey {
  return (COVERS as readonly string[]).includes(color ?? "") ? (color as CoverKey) : COVERS[hash(title) % COVERS.length];
}
