import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { getCategories } from "@/lib/reviews";
import type { Review } from "@/types/review";
import { uploadsEnabled } from "@/lib/storage";
import { getCoverIndex } from "@/lib/cover-index";
import { EditorClient } from "../editor-client";

export const metadata: Metadata = { title: "Edit ulasan", robots: { index: false } };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/editor/${id}`)}`);
  if (!db) notFound();
  if (!UUID.test(id)) notFound();

  // Hanya pemilik yang bisa membuka ulasannya untuk diedit
  const { rows } = await db.query<Review>("select * from reviews where id = $1 and user_id = $2", [id, user.id]);
  if (!rows[0]) notFound();

  const [categories, covers] = await Promise.all([getCategories(), getCoverIndex()]);
  return (
    <EditorClient
      userId={user.id}
      authorName={user.name}
      categories={categories}
      review={rows[0]}
      canUpload={uploadsEnabled()}
      covers={covers.all}
    />
  );
}
