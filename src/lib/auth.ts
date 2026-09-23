import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { slugify } from "@/lib/reviews";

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
    // ponytail: email belum dikirim, tautan reset dicetak di log server; pasang Resend/SMTP sebelum produksi
    sendResetPassword: async ({ user, url }) => {
      console.log(`[reset password] ${user.email}: ${url}`);
    },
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
