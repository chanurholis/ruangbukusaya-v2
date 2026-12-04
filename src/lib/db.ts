import { Pool, types } from "pg";
import { attachDatabasePool } from "@vercel/functions";

// Kolom `date` dikembalikan apa adanya ("YYYY-MM-DD"), bukan Date JS yang bergeser zona waktu
types.setTypeParser(types.builtins.DATE, (v) => v);

const g = globalThis as unknown as { pool?: Pool };

function createPool(connectionString: string) {
  // Serverless: tiap instance cukup beberapa koneksi; pakai pooler (mis. Supabase port 6543) di produksi.
  const pool = new Pool({
    connectionString,
    max: Number(process.env.DATABASE_POOL_MAX) || 5,
    idleTimeoutMillis: 5_000,
  });
  // Di Vercel (Fluid compute): tutup koneksi idle sebelum instance disuspend. Di luar Vercel tidak berefek.
  attachDatabasePool(pool);
  return pool;
}

// ponytail: graceful fallback saat DATABASE_URL belum diisi, agar build tidak crash
// Pool disimpan di globalThis agar HMR `next dev` tidak membuka koneksi baru tiap reload.
export const db = process.env.DATABASE_URL ? (g.pool ??= createPool(process.env.DATABASE_URL)) : null;
