import type { Metadata } from "next";
import { FEED_TYPES, OG_BASE, OG_IMAGE } from "@/lib/constants";
import { ARCHIVE_DESC, ARCHIVE_TITLE, getArchive } from "@/lib/archive";
import { archivePath, categoryPath } from "@/lib/urls";
import { ArchiveView } from "@/components/archive-view";

// Halaman 1 arsip; halaman berikutnya di /reviews/page/[page], kategori di /categories/[slug], pencarian di /search.
// URL lama (?q=, ?category=, ?page=) dialihkan oleh src/proxy.ts.
export const revalidate = 60;

export const metadata: Metadata = {
  title: ARCHIVE_TITLE,
  description: ARCHIVE_DESC,
  alternates: { canonical: archivePath(), types: FEED_TYPES },
  openGraph: { ...OG_BASE, type: "website", title: ARCHIVE_TITLE, description: ARCHIVE_DESC, url: archivePath(), images: [OG_IMAGE] },
};

export default async function ReviewsPage() {
  const archive = await getArchive({ page: 1 });
  return (
    <ArchiveView
      archive={archive}
      page={1}
      title={ARCHIVE_TITLE}
      description={ARCHIVE_DESC}
      kicker={`${archive.total} ulasan`}
      pageHref={archivePath}
      chipHref={(c) => (c ? categoryPath(c) : archivePath())}
      breadcrumb={[{ name: "Ulasan", path: archivePath() }]}
      empty={{ text: "Belum ada ulasan.", href: "/editor", cta: "Tulis ulasan pertama" }}
    />
  );
}
