// Bersama untuk /categories/[slug] dan /categories/[slug]/page/[page].
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { FEED_TYPES, OG_BASE, OG_IMAGE } from "@/lib/constants";
import { findCategory, getArchive, parsePage } from "@/lib/archive";
import { archivePath, categoryPath } from "@/lib/urls";
import { ArchiveView } from "@/components/archive-view";

/** "1" = halaman pertama (tanpa segmen /page); selain itu harus angka ≥ 2. */
const pageOf = (raw: string) => (raw === "1" ? 1 : parsePage(raw));

export async function categoryMetadata(slug: string, rawPage: string): Promise<Metadata> {
  const [category, page] = [await findCategory(slug), pageOf(rawPage)];
  if (!category || !page) return { title: "Kategori tidak ditemukan", robots: { index: false } };
  const base = `Ulasan Buku ${category}`;
  const title = page > 1 ? `${base} — Halaman ${page}` : base;
  const description = `Kumpulan ulasan dan resensi buku kategori ${category} di Ruang Buku Saya.`;
  const url = categoryPath(category, page);
  return {
    title,
    description,
    alternates: { canonical: url, types: FEED_TYPES },
    openGraph: { ...OG_BASE, type: "website", title, description, url, images: [OG_IMAGE] },
  };
}

export async function categoryArchive(slug: string, rawPage: string) {
  const [category, page] = [await findCategory(slug), pageOf(rawPage)];
  if (!category || !page) notFound();
  const archive = await getArchive({ category, page });
  if (db && !archive.reviews.length) notFound();
  return (
    <ArchiveView
      archive={archive}
      page={page}
      category={category}
      title={`Ulasan ${category}`}
      description={`Semua ulasan buku dalam kategori ${category}.`}
      kicker={`${archive.total} ulasan${page > 1 ? ` · halaman ${page}` : ""}`}
      pageHref={(p) => categoryPath(category, p)}
      chipHref={(c) => (c ? categoryPath(c) : archivePath())}
      breadcrumb={[
        { name: "Ulasan", path: archivePath() },
        { name: category, path: categoryPath(category) },
        ...(page > 1 ? [{ name: `Halaman ${page}`, path: categoryPath(category, page) }] : []),
      ]}
      empty={{ text: "Belum ada ulasan di kategori ini.", href: archivePath(), cta: "Lihat semua ulasan" }}
    />
  );
}
