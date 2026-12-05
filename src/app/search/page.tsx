import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getArchive } from "@/lib/archive";
import { archivePath } from "@/lib/urls";
import { ArchiveView } from "@/components/archive-view";

type Props = { searchParams: Promise<{ q?: string; category?: string; page?: string }> };

// Hasil pencarian: dinamis, tidak diindeks (konten tipis & duplikat), dilarang di robots.txt
export const metadata: Metadata = { title: "Cari ulasan", robots: { index: false, follow: true } };

function href(q: string, category?: string | null, page = 1) {
  const p = new URLSearchParams({ q });
  if (category) p.set("category", category);
  if (page > 1) p.set("page", String(page));
  return `/search?${p}`;
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const category = (sp.category ?? "").trim() || undefined;
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  if (!q) redirect(archivePath());

  const archive = await getArchive({ q, category, page });
  return (
    <ArchiveView
      archive={archive}
      page={page}
      query={q}
      category={category}
      title={`Hasil pencarian “${q}”`}
      description={category ? `Di kategori ${category}.` : "Di semua ulasan."}
      kicker={`${archive.total} ulasan ditemukan`}
      pageHref={(p) => href(q, category, p)}
      chipHref={(c) => href(q, c)}
      breadcrumb={[{ name: "Cari", path: href(q) }]}
      empty={{ text: "Tidak ada ulasan yang cocok dengan pencarianmu.", href: archivePath(), cta: "Lihat semua ulasan" }}
    />
  );
}
