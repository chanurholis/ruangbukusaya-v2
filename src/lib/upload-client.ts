// Unggah gambar dari browser: perkecil dulu di perangkat agar foto ponsel (sering 3–8 MB) muat di batas server.

export const UPLOAD_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
const MAX_SIDE = 1600;
const MAX_BYTES = 4 * 1024 * 1024; // batas body fungsi Vercel 4,5 MB

type Result = { ok: true; url: string } | { ok: false; message: string };

/** Perkecil ke sisi terpanjang 1600 px dan ubah ke WebP (atau JPEG bila browser tak bisa). GIF dibiarkan agar animasinya utuh. */
async function shrink(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= 1024 * 1024 && file.type !== "image/png") return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.85));
  const webp = await encode("image/webp");
  // Safari lama mengembalikan PNG untuk image/webp
  return webp?.type === "image/webp" ? webp : ((await encode("image/jpeg")) ?? file);
}

export async function uploadImage(file: File): Promise<Result> {
  if (!UPLOAD_ACCEPT.split(",").includes(file.type)) return { ok: false, message: "Format gambar harus JPG, PNG, WebP atau GIF." };
  let blob: Blob;
  try {
    blob = await shrink(file);
  } catch {
    return { ok: false, message: "Gambar tidak bisa dibaca." };
  }
  if (blob.size > MAX_BYTES) return { ok: false, message: "Ukuran gambar maksimal 4 MB." };

  const body = new FormData();
  body.append("file", blob, file.name);
  try {
    const res = await fetch("/api/uploads", { method: "POST", body });
    const data = await res.json();
    return res.ok ? { ok: true, url: data.url } : { ok: false, message: data.message ?? "Gagal mengunggah gambar." };
  } catch {
    return { ok: false, message: "Tidak dapat terhubung ke server." };
  }
}
