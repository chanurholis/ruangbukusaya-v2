// Service worker Ruang Buku Saya: ulasan yang pernah dibuka tetap bisa dibaca saat offline.
// - Halaman publik: network-first. Salinan terakhir disimpan bersama aset /_next/static yang dirujuk
//   HTML-nya (CSS, chunk JS, font), jadi tampil utuh saat offline. Offline & belum tersimpan → /offline.
// - /_next/static: dilayani dari cache bila ada (nama ber-hash, immutable), selain itu jaringan.
// - Tidak pernah menyimpan API, halaman privat/auth, payload RSC, atau respons private/no-store.
// - Aset yang tak lagi dirujuk halaman tersimpan dibuang berkala (setelah deploy baru, misalnya).
// Naikkan VERSION bila strategi berubah; cache lama dihapus saat activate.
const VERSION = "v1";
const PAGES = `rbs-pages-${VERSION}`;
const STATIC = `rbs-static-${VERSION}`;
const OFFLINE_URL = "/offline";
const MAX_PAGES = 40;
const GC_INTERVAL = 10 * 60 * 1000;

const PRIVATE = /^\/(api|account|reading|editor|login|register|forgot-password|reset-password|search)(\/|$)/;
const ASSET = /\/_next\/static\/[\w\-.~%/]+?\.(?:js|css|woff2?)/g;

let lastGc = 0;

/** Simpan HTML halaman + aset yang dirujuknya. */
async function savePage(path, response) {
  const html = await response.clone().text();
  const assets = [...new Set(html.match(ASSET) || [])];
  const st = await caches.open(STATIC);
  await Promise.all(
    assets.map(async (a) => {
      if (await st.match(a)) return;
      try {
        const r = await fetch(a);
        if (r.ok) await st.put(a, r);
      } catch {}
    })
  );
  const pages = await caches.open(PAGES);
  await pages.put(path, response);
  // Buang halaman terlama (urutan sisip; put ulang memindahkannya ke akhir)
  const keys = (await pages.keys()).filter((r) => new URL(r.url).pathname !== OFFLINE_URL);
  for (let i = 0; i < keys.length - MAX_PAGES; i++) await pages.delete(keys[i]);
}

/** Hapus aset yang tidak dirujuk halaman tersimpan mana pun; perbarui salinan /offline. */
async function gc() {
  lastGc = Date.now();
  try {
    const fresh = await fetch(OFFLINE_URL, { cache: "no-store" });
    if (fresh.ok) await savePage(OFFLINE_URL, fresh);
  } catch {}
  const pages = await caches.open(PAGES);
  const used = new Set();
  for (const req of await pages.keys()) {
    const html = await (await pages.match(req)).text();
    for (const a of html.match(ASSET) || []) used.add(a);
  }
  const st = await caches.open(STATIC);
  for (const req of await st.keys()) {
    if (!used.has(new URL(req.url).pathname)) await st.delete(req);
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    fetch(OFFLINE_URL, { cache: "reload" })
      .then((r) => (r.ok ? savePage(OFFLINE_URL, r) : undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([PAGES, STATIC]);
      for (const key of await caches.keys()) {
        if (key.startsWith("rbs-") && !keep.has(key)) await caches.delete(key);
      }
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })()
  );
});

function cacheable(response) {
  if (!response || !response.ok || response.type !== "basic") return false;
  return !/no-store|private/.test(response.headers.get("cache-control") || "");
}

async function offlineFallback() {
  return (await caches.match(OFFLINE_URL)) || Response.error();
}

async function handleNavigation(event, path) {
  try {
    const response = (await event.preloadResponse) || (await fetch(event.request));
    if (cacheable(response)) {
      const copy = response.clone();
      event.waitUntil(
        savePage(path, copy).then(() => (Date.now() - lastGc > GC_INTERVAL ? gc() : undefined)).catch(() => {})
      );
    }
    return response;
  } catch {
    const cached = await (await caches.open(PAGES)).match(path);
    return cached || offlineFallback();
  }
}

async function handleStatic(event) {
  return (await caches.match(event.request, { ignoreSearch: true })) || fetch(event.request);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Payload RSC navigasi klien: biarkan ke jaringan; bila gagal, Next beralih ke navigasi penuh (ditangani di bawah)
  if (request.headers.get("RSC") || url.searchParams.has("_rsc")) return;

  if (request.mode === "navigate") {
    if (PRIVATE.test(url.pathname)) {
      // Halaman privat tidak disimpan, tapi tetap tampilkan halaman offline bila jaringan putus
      event.respondWith(fetch(request).catch(offlineFallback));
      return;
    }
    event.respondWith(handleNavigation(event, url.pathname));
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) event.respondWith(handleStatic(event));
});
