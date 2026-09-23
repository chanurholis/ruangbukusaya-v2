import { Pool, types } from "pg";

// Kolom `date` dikembalikan apa adanya ("YYYY-MM-DD"), bukan Date JS yang bergeser zona waktu
types.setTypeParser(types.builtins.DATE, (v) => v);

const g = globalThis as unknown as { pool?: Pool };

// ponytail: graceful fallback saat DATABASE_URL belum diisi, agar build tidak crash
// Pool disimpan di globalThis agar HMR `next dev` tidak membuka koneksi baru tiap reload.
export const db = process.env.DATABASE_URL
  ? (g.pool ??= new Pool({ connectionString: process.env.DATABASE_URL }))
  : null;
