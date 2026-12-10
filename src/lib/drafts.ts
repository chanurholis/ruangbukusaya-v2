// Draf ulasan baru di server (tabel drafts, satu per pengguna). Dibaca halaman /editor, ditulis lewat app/editor/actions.ts.
import { db } from "@/lib/db";
import type { ReviewInput } from "@/lib/validation";

export type Draft = { data: Partial<ReviewInput>; updatedAt: number };

/** Batas panjang tiap isian draf (sedikit di atas batas validasi, agar draf yang belum valid tetap tersimpan). */
export const DRAFT_LIMITS: Record<keyof ReviewInput, number> = {
  title: 300,
  excerpt: 600,
  category: 100,
  book_title: 300,
  book_author: 200,
  rating: 1,
  cover_image: 300,
  content: 300_000,
};

export async function getDraft(userId: string): Promise<Draft | null> {
  if (!db) return null;
  const { rows } = await db.query<{ data: Partial<ReviewInput>; updated_at: Date }>(
    "select data, updated_at from drafts where user_id = $1",
    [userId]
  );
  return rows[0] ? { data: rows[0].data, updatedAt: rows[0].updated_at.getTime() } : null;
}

export async function deleteDraftOf(userId: string) {
  await db?.query("delete from drafts where user_id = $1", [userId]);
}
