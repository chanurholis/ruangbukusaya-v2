"use server";

import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { DRAFT_LIMITS, deleteDraftOf } from "@/lib/drafts";
import type { ReviewInput } from "@/lib/validation";

type DraftResult = { ok: true; updatedAt: number } | { ok: false; message: string };

/** Simpan draf ulasan baru milik pengguna yang sedang masuk (menimpa draf sebelumnya). */
export async function saveDraft(input: Partial<Record<keyof ReviewInput, unknown>>): Promise<DraftResult> {
  if (!db) return { ok: false, message: "Database belum dikonfigurasi." };
  const user = await getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Silakan masuk kembali." };

  const data: Partial<ReviewInput> = {};
  for (const key of Object.keys(DRAFT_LIMITS) as (keyof ReviewInput)[]) {
    const value = input?.[key];
    if (value === undefined || value === "") continue;
    if (typeof value !== "string") return { ok: false, message: "Draf tidak valid." };
    if (value.length > DRAFT_LIMITS[key]) return { ok: false, message: "Draf terlalu panjang untuk disimpan." };
    data[key] = value;
  }

  const { rows } = await db.query<{ updated_at: Date }>(
    `insert into drafts (user_id, data, updated_at) values ($1, $2, now())
     on conflict (user_id) do update set data = excluded.data, updated_at = now()
     returning updated_at`,
    [user.id, data]
  );
  return { ok: true, updatedAt: rows[0].updated_at.getTime() };
}

export async function deleteDraft(): Promise<{ ok: boolean }> {
  const user = await getUser();
  if (!user) return { ok: false };
  await deleteDraftOf(user.id);
  return { ok: true };
}
