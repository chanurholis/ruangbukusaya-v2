/** Teks → slug URL: huruf kecil ASCII, angka dan tanda hubung. Tanpa impor lain agar bisa dipakai di mana saja. */
export function slugify(text: string, fallback = "ulasan") {
  return (
    text
      .normalize("NFD") // pisahkan diakritik lalu buang
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || fallback
  );
}
