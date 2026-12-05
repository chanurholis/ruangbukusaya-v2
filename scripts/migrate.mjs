// Penerap migrasi: menjalankan db/migrations/*.sql yang belum tercatat di tabel schema_migrations, berurutan,
// masing-masing dalam satu transaksi. Tanpa dependensi selain pg.
//
//   npm run db:migrate                 terapkan migrasi yang tertunda (DATABASE_URL dari .env.local)
//   npm run db:migrate -- --status     tampilkan status tanpa menerapkan
//   npm run db:migrate -- --seed       terapkan lalu isi data contoh (db/seed.sql)
//   node scripts/migrate.mjs --if-production
//                                      hanya jalan saat build produksi Vercel (VERCEL_ENV=production)
//
// Aturan: jangan ubah file yang sudah diterapkan; tambahkan file baru bernomor berikutnya. Migrasi harus
// kompatibel dengan kode versi sebelumnya (tambah kolom/tabel, jangan hapus/ganti nama), karena di Vercel
// migrasi berjalan saat build, sebelum versi baru menggantikan yang lama.

import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import nextEnv from "@next/env";
import pg from "pg";

const root = join(import.meta.dirname, "..");
const args = new Set(process.argv.slice(2));

if (args.has("--if-production") && process.env.VERCEL_ENV !== "production") {
  console.log("[migrate] bukan build produksi Vercel, dilewati");
  process.exit(0);
}

nextEnv.loadEnvConfig(root);
const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[migrate] DATABASE_URL kosong, dilewati");
  process.exit(0);
}

const dir = join(root, "db/migrations");
const files = (await readdir(dir)).filter((f) => /^\d{4}_[\w-]+\.sql$/.test(f)).sort();
const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query(`
    create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now());
    alter table schema_migrations enable row level security;`);
  const applied = new Set((await client.query("select name from schema_migrations")).rows.map((r) => r.name));
  const pending = files.filter((f) => !applied.has(f));

  if (args.has("--status")) {
    for (const f of files) console.log(`${applied.has(f) ? "✓" : "·"} ${f}`);
    console.log(pending.length ? `[migrate] ${pending.length} tertunda` : "[migrate] semua sudah diterapkan");
  } else {
    for (const file of pending) {
      const sql = await readFile(join(dir, file), "utf8");
      await client.query("begin");
      try {
        // Kunci per transaksi: dua build bersamaan tidak menerapkan migrasi yang sama dua kali.
        // (Kunci level transaksi juga aman di pooler mode transaksi Supabase.)
        await client.query("select pg_advisory_xact_lock(hashtext('ruangbukusaya:migrate'))");
        const { rowCount } = await client.query("select 1 from schema_migrations where name = $1", [file]);
        if (!rowCount) {
          await client.query(sql);
          await client.query("insert into schema_migrations (name) values ($1)", [file]);
          console.log(`[migrate] ✓ ${file}`);
        }
        await client.query("commit");
      } catch (err) {
        await client.query("rollback");
        throw new Error(`${file}: ${err.message}`, { cause: err });
      }
    }
    if (!pending.length) console.log("[migrate] tidak ada migrasi tertunda");

    if (args.has("--seed")) {
      await client.query(await readFile(join(root, "db/seed.sql"), "utf8"));
      console.log("[migrate] ✓ data contoh (db/seed.sql)");
    }
  }
} catch (err) {
  console.error(`[migrate] gagal: ${err.message}`);
  process.exitCode = 1;
} finally {
  await client.end();
}
