"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { isValid, validateProfile, type ProfileInput } from "@/lib/validation";
import type { ActionResult } from "@/app/reading/actions";

export async function updateProfile(input: ProfileInput): Promise<ActionResult<keyof ProfileInput>> {
  const user = await getUser();
  if (!user || !db) return { ok: false, message: "Sesi berakhir. Silakan masuk kembali." };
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
