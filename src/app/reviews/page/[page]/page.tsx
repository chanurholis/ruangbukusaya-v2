import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { FEED_TYPES, OG_BASE, OG_IMAGE } from "@/lib/constants";
import { ARCHIVE_DESC, ARCHIVE_TITLE, getArchive, parsePage } from "@/lib/archive";
import { archivePath, categoryPath } from "@/lib/urls";
import { ArchiveView } from "@/components/archive-view";

export const revalidate = 60;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = parsePage((await params).page);
  if (!page) return { robots: { index: false } };
  const title = `${ARCHIVE_TITLE} — Halaman ${page}`;
  return {
    title,
    description: ARCHIVE_DESC,
    alternates: { canonical: archivePath(page), types: FEED_TYPES },
    openGraph: { ...OG_BASE, type: "website", title, description: ARCHIVE_DESC, url: archivePath(page), images: [OG_IMAGE] },
  };
}

export default async function ReviewsPageN({ params }: Props) {
  const raw = (await params).page;
  if (raw === "1") permanentRedirect(archivePath());
  const page = parsePage(raw);
  if (!page) notFound();
  const archive = await getArchive({ page });
  if (db && !archive.reviews.length) notFound(); // di luar jangkauan
  return (
    <ArchiveView
      archive={archive}
      page={page}
      title={ARCHIVE_TITLE}
      description={ARCHIVE_DESC}
      kicker={`${archive.total} ulasan · halaman ${page}`}
      pageHref={archivePath}
      chipHref={(c) => (c ? categoryPath(c) : archivePath())}
      breadcrumb={[
        { name: "Ulasan", path: archivePath() },
        { name: `Halaman ${page}`, path: archivePath(page) },
      ]}
      empty={{ text: "Belum ada ulasan.", href: "/editor", cta: "Tulis ulasan pertama" }}
    />
  );
}
