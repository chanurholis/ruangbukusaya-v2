import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { IMAGE_TYPES, sniffImage } from "@/lib/image-type";
import { putObject, storageConfig } from "@/lib/storage";

const MAX_BYTES = 4 * 1024 * 1024;
const UPLOADS_PER_HOUR = 30;

const fail = (status: number, message: string) => NextResponse.json({ success: false, message }, { status });

/** Unggah satu gambar untuk isi ulasan → URL publik. Body: multipart/form-data dengan field `file`. */
export async function POST(req: Request) {
  if (!db) return fail(503, "Database belum dikonfigurasi.");
  if (!storageConfig()) return fail(503, "Unggah gambar belum tersedia. Tempel alamat gambar sebagai gantinya.");
  const user = await getUser();
  if (!user) return fail(401, "Silakan masuk terlebih dahulu.");

  const { rows } = await db.query<{ n: number }>(
    "select count(*)::int as n from uploads where user_id = $1 and created_at > now() - interval '1 hour'",
    [user.id]
  );
  if (rows[0].n >= UPLOADS_PER_HOUR) return fail(429, `Maksimal ${UPLOADS_PER_HOUR} gambar per jam. Coba lagi nanti.`);

  let file: FormDataEntryValue | null;
  try {
    file = (await req.formData()).get("file");
  } catch {
    return fail(400, "Kirim gambar sebagai form-data.");
  }
  if (!(file instanceof File) || !file.size) return fail(400, "Pilih gambar terlebih dahulu.");
  if (file.size > MAX_BYTES) return fail(413, "Ukuran gambar maksimal 4 MB.");

  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = sniffImage(bytes);
  if (!ext) return fail(415, "Format gambar harus JPG, PNG, WebP atau GIF.");

  const path = `${user.id}/${new Date().getFullYear()}/${randomUUID()}.${ext}`;
  try {
    const url = await putObject(path, bytes, IMAGE_TYPES[ext]);
    await db.query("insert into uploads (user_id, path, size, content_type) values ($1, $2, $3, $4)", [user.id, path, bytes.length, IMAGE_TYPES[ext]]);
    return NextResponse.json({ success: true, url }, { status: 201 });
  } catch (err) {
    console.error("[upload]", err);
    return fail(502, "Gagal menyimpan gambar. Coba lagi.");
  }
}
