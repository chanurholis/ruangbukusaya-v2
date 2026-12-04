import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { waitUntil } from "@vercel/functions";
import { db } from "@/lib/db";
import { slugify } from "@/lib/reviews";
import { revalidateReviews } from "@/lib/revalidate";
import { sendEmail } from "@/lib/email";

const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET }
    : undefined;

/** Slug dari nama (atau email), sufiks acak jika sudah dipakai. */
// ponytail: cek-lalu-insert tidak atomik; dua pendaftar bernama sama di detik yang sama bisa kena unique violation
async function uniqueUsername(name: string, email: string) {
  const base = slugify(name, slugify(email.split("@")[0], "pembaca")).slice(0, 30).replace(/-+$/, "");
  const { rowCount } = await db!.query(`select 1 from "user" where username = $1`, [base]);
  return rowCount ? `${base}-${Math.random().toString(36).slice(2, 6)}` : base;
}

export const auth = betterAuth({
  database: db ?? undefined,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // Lewat Resend bila RESEND_API_KEY diisi; tanpa itu tautan dicetak di log server (lihat lib/email.ts)
    // Tidak di-await (waitUntil) agar lama respons tidak membocorkan apakah email terdaftar
    sendResetPassword: async ({ user, url }) => {
      waitUntil(sendEmail({
        to: user.email,
        subject: "Atur ulang kata sandi Ruang Buku Saya",
        text: `Halo ${user.name},\n\nKlik tautan berikut untuk membuat kata sandi baru (berlaku 1 jam):\n${url}\n\nAbaikan email ini jika kamu tidak meminta reset kata sandi.`,
        action: { label: "Atur ulang kata sandi", url },
        logLabel: "reset password",
      }));
    },
    revokeSessionsOnPasswordReset: true,
  },
  socialProviders: google ? { google } : {},
  // Kolom profil tambahan (db/schema.sql); diubah lewat server action, bukan saat daftar
  user: {
    additionalFields: {
      status: { type: "string", required: false, input: false },
      status_updated_at: { type: "date", required: false, input: false },
      avatar: { type: "string", required: false, input: false },
      username: { type: "string", required: false, input: false },
    },
    // Hapus akun dari /account/settings: wajib kata sandi (akun email) atau sesi segar (akun Google)
    deleteUser: {
      enabled: true,
      // Ulasan memakai `on delete set null`, jadi dihapus eksplisit; rak & catatan bacaan ikut terhapus lewat cascade
      // Revalidasi di sini karena hanya di sini slug-nya masih diketahui; afterDelete tidak menerima data tambahan
      beforeDelete: async (user) => {
        const { rows } = await db!.query<{ slug: string }>("delete from reviews where user_id = $1 returning slug", [user.id]);
        revalidateReviews(...rows.map((r) => r.slug));
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({ data: { ...user, username: await uniqueUsername(user.name, user.email) } }),
      },
    },
  },
  plugins: [nextCookies()],
});

export const googleEnabled = !!google;

/** User yang sedang login (server), atau null. */
export async function getUser() {
  if (!db) return null;
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}
