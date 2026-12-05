"use client";

import { useEffect, useState } from "react";
import { RotateCw } from "lucide-react";

export function RetryButton() {
  return (
    <button type="button" onClick={() => location.reload()} className="btn-pill mt-6 gap-2">
      <RotateCw className="size-4" aria-hidden />
      Coba lagi
    </button>
  );
}

type Saved = { path: string; title: string };

/** Halaman publik yang disimpan service worker, bisa dibaca tanpa koneksi. */
export function SavedPages() {
  const [pages, setPages] = useState<Saved[]>([]);

  useEffect(() => {
    if (!("caches" in window)) return;
    let cancelled = false;
    (async () => {
      const names = (await caches.keys()).filter((k) => k.startsWith("rbs-pages-"));
      const found: Saved[] = [];
      for (const name of names) {
        const cache = await caches.open(name);
        for (const req of await cache.keys()) {
          const path = new URL(req.url).pathname;
          if (path === "/offline") continue;
          const html = await (await cache.match(req))?.text();
          const raw = html?.match(/<title>([^<]*)<\/title>/)?.[1];
          if (!raw) continue;
          const title = new DOMParser().parseFromString(raw, "text/html").documentElement.textContent ?? raw;
          found.push({ path, title: title.replace(/ — Ruang Buku Saya$/, "") });
        }
      }
      if (!cancelled) setPages(found.reverse());
    })().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (pages.length === 0) return null;
  return (
    <section className="mt-12 w-full text-left">
      <h2 className="kicker">Tersimpan di perangkat ini</h2>
      <ul className="mt-3 divide-y divide-border border-y border-border">
        {pages.map((p) => (
          // <a> biasa: navigasi penuh dilayani service worker dari cache
          <li key={p.path}>
            <a href={p.path} className="block py-3 text-[15px] font-semibold hover:text-primary">
              {p.title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
