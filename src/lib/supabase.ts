import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// ponytail: graceful fallback saat env belum diisi, agar build tidak crash
export const supabase =
  url.startsWith("http") && key.length > 0
    ? createClient(url, key)
    : null;

/** Helper: query reviews table, returns [] if supabase not configured */
export async function queryReviews(
  builder?: (q: ReturnType<NonNullable<typeof supabase>["from"]>) => unknown
) {
  if (!supabase) return [];
  const q = supabase.from("reviews").select("*");
  if (builder) builder(q as never);
  const { data } = await q;
  return data ?? [];
}
