import { ImageResponse } from "next/og";
import { BLUE, BookGlyph } from "@/lib/og";

// Ikon situs: /icon/32 (favicon), /icon/192 & /icon/512 (manifest PWA). Latar penuh agar aman sebagai ikon "maskable".
export function generateImageMetadata() {
  return [32, 192, 512].map((n) => ({ id: String(n), size: { width: n, height: n }, contentType: "image/png" }));
}

export default async function Icon({ id }: { id: Promise<string | number> | string | number }) {
  const n = Number(await id);
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          backgroundColor: BLUE,
          borderRadius: n <= 32 ? 7 : 0,
        }}
      >
        <BookGlyph size={Math.round(n * (n <= 32 ? 0.7 : 0.52))} stroke={n <= 32 ? 2.4 : 2} />
      </div>
    ),
    { width: n, height: n }
  );
}
