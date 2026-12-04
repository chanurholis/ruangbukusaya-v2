import { ImageResponse } from "next/og";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/constants";
import { BLUE, BookGlyph, INK, MUTED, OG_SIZE, OgCover, ogFonts } from "@/lib/og";

// Gambar bawaan untuk halaman tanpa gambar sendiri (beranda, arsip, profil)
export const alt = SITE_NAME;
export const size = OG_SIZE;
export const contentType = "image/png";

const shelf = [
  { title: "Catatan bacaan", color: "biru" },
  { title: "Ulasan jujur", color: "jingga" },
  { title: "Jurnal harian", color: "hijau" },
];

export default async function Image() {
  const fonts = await ogFonts();
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          padding: "72px",
          gap: 48,
          fontFamily: "Inter",
          backgroundColor: "#ffffff",
          backgroundImage: "linear-gradient(135deg, #E3F2FD 0%, #ffffff 60%)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 96, height: 96, borderRadius: 26, backgroundColor: BLUE }}>
            <BookGlyph size={56} />
          </div>
          <div style={{ marginTop: 40, fontSize: 78, fontWeight: 800, letterSpacing: -2, color: INK }}>{SITE_NAME}</div>
          <div style={{ marginTop: 18, fontSize: 34, lineHeight: 1.35, color: MUTED }}>{SITE_DESCRIPTION}</div>
          <div style={{ marginTop: 36, fontSize: 26, fontWeight: 800, color: BLUE }}>{new URL(SITE_URL).host}</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>
          {shelf.map((b, i) => (
            <div key={b.title} style={{ display: "flex", marginBottom: i * 28 }}>
              <OgCover title={b.title} color={b.color} width={150} />
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
