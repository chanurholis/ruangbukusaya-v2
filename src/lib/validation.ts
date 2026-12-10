// Validasi dipakai di client (pesan per field) dan server (sumber kebenaran).
// Tanpa validasi bawaan HTML: form memakai noValidate.

export type Errors<K extends string> = Partial<Record<K, string>>;

type Rule = [failed: boolean, message: string];

/** Pesan dari aturan pertama yang gagal. */
function first(...rules: Rule[]) {
  return rules.find(([failed]) => failed)?.[1];
}

function collect<K extends string>(fields: Record<K, string | undefined>): Errors<K> {
  return Object.fromEntries(Object.entries(fields).filter(([, m]) => m)) as Errors<K>;
}

export const isValid = (errors: object) => Object.keys(errors).length === 0;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const email = (v: string) =>
  first([!v.trim(), "Email wajib diisi."], [!EMAIL.test(v.trim()), "Format email tidak valid, contoh: nama@email.com."]);

const newPassword = (v: string) =>
  first([!v, "Kata sandi wajib diisi."], [v.length < 8, "Kata sandi minimal 8 karakter."], [v.length > 128, "Kata sandi terlalu panjang."]);

export function validateLogin(v: { email: string; password: string }) {
  return collect({ email: email(v.email), password: first([!v.password, "Kata sandi wajib diisi."]) });
}

export function validateRegister(v: { name: string; email: string; password: string }) {
  return collect({
    name: name(v.name),
    email: email(v.email),
    password: newPassword(v.password),
  });
}

export const validateEmail = (v: { email: string }) => collect({ email: email(v.email) });
export const validatePassword = (v: { password: string }) => collect({ password: newPassword(v.password) });

export type ReviewInput = {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  book_title: string;
  book_author: string;
  rating: string; // "" (tanpa rating) atau "1"–"5"
  cover_image: string; // "" = sampul buku otomatis; selain itu URL sampul RBS CDN pilihan penulis
};

/** URL sampul RBS CDN (jsDelivr, proxy, VM): ".../covers/<slug>[-cover|-400].jpg|webp". Padanan coverKeyFromUrl di lib/cdn.ts. */
export const COVER_URL = /^https:\/\/[^\s"'<>]+\/covers\/[a-z0-9-]+\.(?:jpg|webp)$/;

/** Jumlah kata dari HTML editor. */
export const countWords = (html: string) => html.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;

export function validateReview(v: ReviewInput) {
  const title = v.title.trim();
  const words = countWords(v.content);
  return collect({
    title: first([!title, "Judul wajib diisi."], [title.length < 5, "Judul minimal 5 karakter."], [title.length > 150, "Judul maksimal 150 karakter."]),
    excerpt: first([!v.excerpt.trim(), "Ringkasan wajib diisi."], [v.excerpt.trim().length > 300, "Ringkasan maksimal 300 karakter."]),
    content: first([words === 0, "Isi ulasan masih kosong."], [words < 30, `Isi ulasan minimal 30 kata (sekarang ${words}).`]),
    category: first([v.category.length > 40, "Kategori maksimal 40 karakter."]),
    book_title: first([v.book_title.length > 150, "Judul buku maksimal 150 karakter."]),
    book_author: first([v.book_author.length > 100, "Nama penulis maksimal 100 karakter."]),
    rating: first([!!v.rating && !/^[1-5]$/.test(v.rating), "Rating harus 1 sampai 5 bintang."]),
    cover_image: first([!!v.cover_image && (v.cover_image.length > 300 || !COVER_URL.test(v.cover_image)), "Pilih sampul dari daftar RBS CDN."]),
  });
}

/** Angka bulat positif dari input teks; "" → null, tidak valid → NaN. */
export function toPositiveInt(v: string) {
  if (!v.trim()) return null;
  return /^\d+$/.test(v.trim()) ? Number(v) : NaN;
}

const day = (v: string, today: string, label: string) =>
  first([!v, `${label} wajib diisi.`], [!DAY.test(v) || isNaN(Date.parse(v)), `${label} tidak valid.`], [v > today, `${label} tidak boleh di masa depan.`]);

export type BookInput = { title: string; author: string; total_pages: string; started_on: string; cover: string };

export function validateBook(v: BookInput, today: string) {
  const pages = toPositiveInt(v.total_pages);
  return collect({
    title: first([!v.title.trim(), "Judul buku wajib diisi."], [v.title.trim().length > 150, "Judul buku maksimal 150 karakter."]),
    author: first([v.author.length > 100, "Nama penulis maksimal 100 karakter."]),
    total_pages: first([Number.isNaN(pages) || pages === 0, "Jumlah halaman harus angka lebih dari 0."], [(pages ?? 0) > 10000, "Jumlah halaman terlalu besar."]),
    started_on: day(v.started_on, today, "Tanggal mulai"),
    cover: first([!!v.cover && !(COVERS as readonly string[]).includes(v.cover), "Pilih warna sampul dari daftar."]),
  });
}

export type LogInput = { reading_id: string; date: string; page: string; note: string };

export function validateLog(v: LogInput, today: string, totalPages?: number | null) {
  const page = toPositiveInt(v.page);
  return collect({
    reading_id: first([!v.reading_id, "Pilih buku yang dibaca."]),
    date: day(v.date, today, "Tanggal"),
    page: first(
      [Number.isNaN(page) || page === 0, "Halaman harus angka lebih dari 0."],
      [!!totalPages && (page ?? 0) > totalPages, `Buku ini hanya ${totalPages} halaman.`]
    ),
    note: first([v.note.length > 2000, "Catatan maksimal 2000 karakter."]),
  });
}

/** Warna sampul buku (kunci; kelas warnanya di components/reading.tsx). */
export const COVERS = ["biru", "nila", "hijau", "jingga", "merah", "ungu", "emas", "arang"] as const;

/** Emoji avatar yang bisa dipilih pengguna. */
export const AVATARS = ["📚", "🦉", "🐱", "🦊", "🐼", "🐧", "🐢", "🦋", "🌸", "🌙", "☕", "🎧", "🍀", "🌈", "🎨", "🚀", "🧸", "🐳"] as const;

export type ProfileInput = { status: string; avatar: string };

export function validateProfile(v: ProfileInput) {
  return collect({
    status: first([v.status.trim().length > 140, "Status maksimal 140 karakter."]),
    avatar: first([!!v.avatar && !(AVATARS as readonly string[]).includes(v.avatar), "Pilih avatar dari daftar."]),
  });
}

const name = (v: string) =>
  first([!v.trim(), "Nama wajib diisi."], [v.trim().length < 2, "Nama minimal 2 karakter."], [v.trim().length > 60, "Nama maksimal 60 karakter."]);

export const validateName = (v: { name: string }) => collect({ name: name(v.name) });

export type PasswordChangeInput = { currentPassword: string; newPassword: string };

export function validatePasswordChange(v: PasswordChangeInput) {
  return collect({
    currentPassword: first([!v.currentPassword, "Kata sandi saat ini wajib diisi."]),
    newPassword:
      newPassword(v.newPassword) ?? first([v.newPassword === v.currentPassword, "Kata sandi baru harus berbeda dari yang lama."]),
  });
}

/** Kalimat yang harus diketik untuk menghapus akun. */
export const DELETE_PHRASE = "hapus akun saya";

export const validateDeleteAccount = (v: { confirm: string }) =>
  collect({ confirm: first([v.confirm.trim().toLowerCase() !== DELETE_PHRASE, `Ketik “${DELETE_PHRASE}” untuk melanjutkan.`]) });
