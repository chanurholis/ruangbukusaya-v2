import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getUser } from "@/lib/auth";
import { getCategories } from "@/lib/reviews";
import { getDraft } from "@/lib/drafts";
import { uploadsEnabled } from "@/lib/storage";
import { getCoverIndex } from "@/lib/cover-index";
import { EditorClient } from "./editor-client";

export const metadata: Metadata = { title: "Tulis ulasan", robots: { index: false } };

type Props = { searchParams: Promise<{ judul?: string; penulis?: string }> };

export default async function EditorPage({ searchParams }: Props) {
  const { judul, penulis } = await searchParams;
  const user = await getUser();
  if (!user) {
    const next = judul ? `/editor?${new URLSearchParams({ judul, ...(penulis && { penulis }) })}` : "/editor";
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  // Dari jurnal bacaan: "Tulis ulasan" pada buku yang selesai mengisi data buku
  const prefill = judul ? { book_title: judul.slice(0, 150), book_author: (penulis ?? "").slice(0, 100) } : undefined;

  const [categories, serverDraft, covers] = await Promise.all([getCategories(), getDraft(user.id), getCoverIndex()]);
  return (
    <EditorClient
      userId={user.id}
      authorName={user.name}
      categories={categories}
      prefill={prefill}
      serverDraft={serverDraft}
      canUpload={uploadsEnabled()}
      covers={covers.all}
    />
  );
}
