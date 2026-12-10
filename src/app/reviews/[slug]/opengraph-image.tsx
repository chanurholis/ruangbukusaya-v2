import { ImageResponse } from "next/og";
import { getReview } from "@/lib/reviews";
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
  const [review, fonts] = await Promise.all([getReview(slug), ogFonts()]);
  const cover = review?.book_title
    ? await findCover({ title: review.book_title, bookSlug: review.book_slug, edition: review.book_cover_edition, image: review.cover_image })
    : null;
  const coverData = await ogCoverData(cover);
  const title = review?.title ?? SITE_NAME;
  const titleSize = title.length > 90 ? 50 : title.length > 55 ? 58 : 68;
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
            {`Ulasan · ${review?.category || "Buku"}`}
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
          {review?.book_title && (
            <div style={{ display: "block", lineClamp: 1, marginTop: 22, fontSize: 30, color: MUTED }}>
              {review.book_author ? `${review.book_title} — ${review.book_author}` : review.book_title}
            </div>
          )}
          {review?.rating ? (
            <div style={{ display: "flex", marginTop: 22 }}>
              <Stars value={review.rating} />
            </div>
          ) : null}

          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: "auto" }}>
            <OgBrand domain={domain} />
            {review && <span style={{ fontSize: 24, color: MUTED }}>{`oleh ${review.author}`}</span>}
          </div>
        </div>

        {review?.book_title && (
          <div style={{ display: "flex", alignItems: "center" }}>
            <OgBookCover title={review.book_title} cover={cover} data={coverData} width={300} />
          </div>
        )}
      </div>
    ),
    { ...size, fonts }
  );
}
