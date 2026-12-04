"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { revalidateReviews } from "@/lib/revalidate";
import { isValid, validateName, validateProfile, type ProfileInput } from "@/lib/validation";
import type { ActionResult } from "@/app/reading/actions";

const expired = { ok: false as const, message: "Sesi berakhir. Silakan masuk kembali." };

export async function updateProfile(input: ProfileInput): Promise<ActionResult<keyof ProfileInput>> {
  const user = await getUser();
  if (!user || !db) return expired;
  const errors = validateProfile(input);
  if (!isValid(errors)) return { ok: false, errors };

  const status = input.status.trim() || null;
  await db.query(
    `update "user"
        set avatar = $1,
            status = $2,
            status_updated_at = case when $2::text is distinct from status then now() else status_updated_at end
      where id = $3`,
    [input.avatar || null, status, user.id]
  );
  revalidatePath("/account");
  revalidatePath(`/author/${user.username}`);
  return { ok: true, message: "Profil diperbarui ✨" };
}

/** Ganti nama tampilan; nama penulis di ulasan lama ikut diperbarui (kolom reviews.author). Username/URL profil tetap. */
export async function updateName(input: { name: string }): Promise<ActionResult<"name">> {
  const user = await getUser();
  if (!user || !db) return expired;
  const errors = validateName(input);
  if (!isValid(errors)) return { ok: false, errors };

  const name = input.name.trim().replace(/\s+/g, " ");
  const client = await db.connect();
  try {
    await client.query("begin");
    await client.query(`update "user" set name = $1, "updatedAt" = now() where id = $2`, [name, user.id]);
    await client.query("update reviews set author = $1 where user_id = $2", [name, user.id]);
    await client.query("commit");
  } catch (err) {
    await client.query("rollback");
    console.error("updateName:", err);
    return { ok: false, message: "Gagal menyimpan. Coba lagi." };
  } finally {
    client.release();
  }
  revalidatePath("/account", "layout");
  revalidatePath("/reviews/[slug]", "page"); // nama penulis tampil di tiap ulasan
  revalidateReviews();
  return { ok: true, message: "Nama diperbarui." };
}

/** Tampilkan atau sembunyikan jurnal bacaan (streak, heatmap, buku yang sedang dibaca) di profil publik. */
export async function updateJournalVisibility(isPublic: boolean): Promise<ActionResult> {
  const user = await getUser();
  if (!user || !db) return expired;
  await db.query(`update "user" set journal_public = $1 where id = $2`, [isPublic, user.id]);
  revalidatePath("/account/settings");
  revalidatePath(`/author/${user.username}`);
  revalidatePath("/");
  return { ok: true, message: isPublic ? "Jurnal bacaan tampil di profil publik." : "Jurnal bacaan kini privat." };
}
