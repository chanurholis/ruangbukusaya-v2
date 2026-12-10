import { ImageResponse } from "next/og";
import { getBook } from "@/lib/books";
import { findCover } from "@/lib/cover-index";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { BLUE, INK, MUTED, OG_SIZE, OgBookCover, OgBrand, Stars, ogCoverData, ogFonts } from "@/lib/og";

export const alt = `Ulasan buku di ${SITE_NAME}`;
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [book, fonts] = await Promise.all([getBook(slug), ogFonts()]);
  const cover = book ? await findCover({ title: book.title, bookSlug: book.slug, edition: book.cover_edition }) : null;
  const coverData = await ogCoverData(cover);
  const title = book?.title ?? SITE_NAME;
  const titleSize = title.length > 60 ? 56 : title.length > 30 ? 66 : 80;
  const domain = new URL(SITE_URL).host;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          padding: "64px 72px",
          gap: 64,
          fontFamily: "Inter",
          backgroundColor: "#ffffff",
          backgroundImage: "linear-gradient(135deg, #E3F2FD 0%, #ffffff 55%)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 800, letterSpacing: 3, color: BLUE, textTransform: "uppercase" }}>
            {book?.review_count ? `Buku · ${book.review_count} ulasan` : "Buku"}
          </div>
          <div
            style={{
              display: "block",
              lineClamp: 3,
              marginTop: 22,
              fontSize: titleSize,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: -1.5,
              color: INK,
            }}
          >
            {title}
          </div>
          {book?.author && <div style={{ display: "block", lineClamp: 1, marginTop: 18, fontSize: 34, color: MUTED }}>{book.author}</div>}
          {book?.avg_rating ? (
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 26 }}>
              <Stars value={Math.round(book.avg_rating)} />
              <span style={{ fontSize: 30, fontWeight: 800, color: INK }}>{book.avg_rating.toLocaleString("id-ID")}</span>
            </div>
          ) : null}

          <div style={{ display: "flex", marginTop: "auto" }}>
            <OgBrand domain={domain} />
          </div>
        </div>

        {book && (
          <div style={{ display: "flex", alignItems: "center" }}>
            <OgBookCover title={book.title} cover={cover} data={coverData} width={300} />
          </div>
        )}
      </div>
    ),
    { ...size, fonts }
  );
}
