import { ImageResponse } from "next/og";
import { BLUE, BookGlyph } from "@/lib/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS membulatkan sudut sendiri, jadi latar penuh
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", backgroundColor: BLUE }}>
        <BookGlyph size={100} />
      </div>
    ),
    size
  );
}
