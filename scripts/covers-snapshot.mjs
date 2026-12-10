// Perbarui data/covers-manifest.snapshot.json dari manifest RBS CDN (cadangan bila CDN tak terjangkau saat build/render).
// Pakai: npm run covers:snapshot
import { writeFile } from "node:fs/promises";

const URLS = [
  "https://cdn.jsdelivr.net/gh/datellmlab/rbs-cdn@main/data/manifest.json",
  "https://raw.githubusercontent.com/datellmlab/rbs-cdn/main/data/manifest.json",
];
const OUT = new URL("../data/covers-manifest.snapshot.json", import.meta.url);

for (const url of URLS) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const manifest = await res.json();
    const count = Object.keys(manifest?.files ?? {}).length;
    if (!count) throw new Error("manifest tanpa entri files");
    await writeFile(OUT, JSON.stringify(manifest, null, 2) + "\n");
    console.log(`Snapshot diperbarui dari ${url}: ${count} sampul (updated ${manifest.updated ?? "?"}).`);
    process.exit(0);
  } catch (err) {
    console.warn(`Gagal mengambil ${url}: ${err.message}`);
  }
}
console.error("Semua sumber manifest gagal; snapshot tidak diubah.");
process.exit(1);
