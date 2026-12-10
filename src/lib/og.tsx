// Bahan bersama untuk gambar Open Graph (next/og). Hanya dipakai di server.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { coverHex, coverOf } from "@/lib/covers";
import { coverSources, type Cover } from "@/lib/cdn";

export const OG_SIZE = { width: 1200, height: 630 };
export const BLUE = "#1976D2";
export const INK = "#242424";
export const MUTED = "#6b6b6b";

/** Inter 400 & 800 dari src/assets/fonts (WOFF; Satori tidak mendukung WOFF2). */
export async function ogFonts() {
  const dir = join(process.cwd(), "src/assets/fonts");
  const [regular, black] = await Promise.all([
    readFile(join(dir, "inter-latin-400-normal.woff")),
    readFile(join(dir, "inter-latin-800-normal.woff")),
  ]);
  return [
    { name: "Inter", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: black, weight: 800 as const, style: "normal" as const },
  ];
}

/** Ikon buku terbuka (lucide BookOpen) sebagai SVG. */
export function BookGlyph({ size, color = "#ffffff", stroke = 2 }: { size: number; color?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 7v14" />
      <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
    </svg>
  );
}

/** Deretan 5 bintang; `value` terisi kuning. */
export function Stars({ value, size = 34 }: { value: number; size?: number }) {
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24">
          <path
            d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"
            fill={i <= value ? "#fbbf24" : "#e5e7eb"}
          />
        </svg>
      ))}
    </div>
  );
}

/** Sampul buku ilustrasi (gradien warna sampul + judul), padanan BookCover di components/reading.tsx. */
export function OgCover({ title, color, width }: { title: string; color?: string | null; width: number }) {
  const [from, to] = coverHex[coverOf(title, color)];
  const height = Math.round(width * 1.5);
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width,
        height,
        borderRadius: 14,
        padding: 26,
        alignItems: "flex-end",
        backgroundImage: `linear-gradient(135deg, ${from}, ${to})`,
        boxShadow: "0 24px 48px rgba(13, 71, 161, 0.25)",
      }}
    >
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 12, width: 2, backgroundColor: "rgba(255,255,255,0.3)" }} />
      <div
        style={{
          display: "block",
          lineClamp: 4,
          color: "rgba(255,255,255,0.95)",
          fontSize: Math.round(width / 10),
          fontWeight: 800,
          textTransform: "uppercase",
          lineHeight: 1.15,
        }}
      >
        {title}
      </div>
    </div>
  );
}

/** Logo + nama situs di pojok gambar. */
export function OgBrand({ domain }: { domain: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 52, height: 52, borderRadius: 14, backgroundColor: BLUE }}>
        <BookGlyph size={30} />
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 26, fontWeight: 800, color: INK }}>Ruang Buku Saya</span>
        <span style={{ fontSize: 20, color: MUTED }}>{domain}</span>
      </div>
    </div>
  );
}

/** JPG sampul RBS CDN sebagai data URI (Satori tidak bisa merender WebP; JPG-lah yang didukung).
 *  Diambil dengan batas waktu dan cadangan proxy; null bila gagal, sehingga gambar OG tetap jadi dengan sampul tipografis. */
export async function ogCoverData(cover: Cover | null): Promise<string | null> {
  if (!cover) return null;
  for (const url of coverSources(cover, "jpg")) {
    try {
      const res = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(4000) });
      if (!res.ok || !res.headers.get("content-type")?.startsWith("image/jpeg")) continue;
      return `data:image/jpeg;base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
    } catch {
      // coba sumber berikutnya
    }
  }
  return null;
}

/** Sampul untuk gambar OG: foto sampul CDN bila ada, selain itu sampul tipografis (OgCover). */
export function OgBookCover({ title, cover, data, width }: { title: string; cover: Cover | null; data: string | null; width: number }) {
  if (!cover || !data) return <OgCover title={title} width={width} />;
  // JPG asli berupa kanvas persegi berbingkai putih; dipotong di tengah ke rasio sampul sebenarnya (trimmed_size).
  const height = Math.min(Math.round((width * cover.height) / cover.width), 500);
  const w = Math.round((height * cover.width) / cover.height);
  return (
    <div style={{ display: "flex", width: w, height, overflow: "hidden", borderRadius: 10, boxShadow: "0 24px 48px rgba(13, 71, 161, 0.25)" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori hanya mengenal <img> */}
      <img src={data} width={w} height={height} alt="" style={{ width: w, height, objectFit: "cover" }} />
    </div>
  );
}
