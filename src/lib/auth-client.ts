import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Email atau kata sandi salah.",
  USER_ALREADY_EXISTS: "Email sudah terdaftar. Silakan masuk.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Email sudah terdaftar. Silakan masuk.",
  PASSWORD_TOO_SHORT: "Kata sandi minimal 8 karakter.",
  INVALID_EMAIL: "Format email tidak valid.",
  INVALID_TOKEN: "Tautan tidak valid atau sudah kedaluwarsa.",
  INVALID_PASSWORD: "Kata sandi salah.",
  PASSWORD_TOO_LONG: "Kata sandi terlalu panjang.",
  CREDENTIAL_ACCOUNT_NOT_FOUND: "Akun ini masuk lewat Google dan tidak memakai kata sandi.",
  SESSION_EXPIRED: "Demi keamanan, keluar lalu masuk lagi sebelum melanjutkan.",
  TOO_MANY_REQUESTS: "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.",
};

/** Pesan error Better Auth dalam Bahasa Indonesia. */
export function authError(error: { code?: string; message?: string; status?: number } | null) {
  if (!error) return "";
  if (error.status === 429) return messages.TOO_MANY_REQUESTS;
  return messages[error.code ?? ""] ?? "Terjadi kesalahan. Coba lagi.";
}

/** Path tujuan setelah login (?next=), hanya path internal agar bukan open redirect. */
export function nextPath() {
  const next = new URLSearchParams(location.search).get("next") ?? "/";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}
