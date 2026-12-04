import { db } from "@/lib/db";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/constants";
import { jakartaIso } from "@/lib/utils";

// RSS 2.0: 30 ulasan terbaru, untuk pembaca RSS & agregator. Disegarkan tiap jam dan setelah ulasan terbit.
export const revalidate = 3600;

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

type Row = { slug: string; title: string; excerpt: string; author: string; date: string; category: string | null; book_title: string | null };

export async function GET() {
  const rows = db
    ? (
        await db.query<Row>(
          "select slug, title, excerpt, author, date, category, book_title from reviews order by date desc limit 30"
        )
      ).rows
    : [];

  const items = rows
    .map((r) => {
      const url = `${SITE_URL}/reviews/${r.slug}`;
      const pub = new Date(jakartaIso(r.date) ?? r.date).toUTCString();
      return `    <item>
      <title>${escape(r.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${pub}</pubDate>
      <dc:creator>${escape(r.author)}</dc:creator>
      ${r.category ? `<category>${escape(r.category)}</category>` : ""}
      <description>${escape(r.book_title ? `Ulasan ${r.book_title}. ${r.excerpt}` : r.excerpt)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escape(SITE_NAME)}</title>
    <link>${SITE_URL}</link>
    <description>${escape(SITE_DESCRIPTION)}</description>
    <language>id</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${rows[0] ? `    <lastBuildDate>${new Date(jakartaIso(rows[0].date) ?? rows[0].date).toUTCString()}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
