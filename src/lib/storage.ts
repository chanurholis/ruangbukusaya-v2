// Penyimpanan gambar unggahan: Supabase Storage lewat REST API (tanpa SDK). Hanya dipakai di server.
const BUCKET = "review-images";

/** Konfigurasi dari env integrasi Supabase di Vercel; null bila belum dipasang (unggah dimatikan). */
export function storageConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  return url && key ? { url, key } : null;
}

export const uploadsEnabled = () => !!storageConfig();

export const publicUrl = (base: string, path: string) => `${base}/storage/v1/object/public/${BUCKET}/${path}`;

async function createBucket({ url, key }: { url: string; key: string }) {
  await fetch(`${url}/storage/v1/bucket`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      id: BUCKET,
      name: BUCKET,
      public: true,
      file_size_limit: 4 * 1024 * 1024,
      allowed_mime_types: ["image/jpeg", "image/png", "image/webp", "image/gif"],
    }),
  });
}

/** Unggah satu file; buat bucket sekali bila belum ada (migrasi 0004 biasanya sudah membuatnya). */
export async function putObject(path: string, body: Uint8Array, contentType: string): Promise<string> {
  const config = storageConfig();
  if (!config) throw new Error("Penyimpanan belum dikonfigurasi");
  const send = () =>
    fetch(`${config.url}/storage/v1/object/${BUCKET}/${path}`, {
      method: "POST",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "x-upsert": "false",
      },
      body: Buffer.from(body),
    });

  let res = await send();
  if (!res.ok && /bucket not found/i.test(await res.clone().text())) {
    await createBucket(config);
    res = await send();
  }
  if (!res.ok) throw new Error(`Storage ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return publicUrl(config.url, path);
}
