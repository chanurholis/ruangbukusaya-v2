"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Indikator navigasi sisi klien. Sengaja bukan app/loading.tsx: loading.tsx membungkus halaman dalam Suspense,
// sehingga header 200 terkirim sebelum notFound()/redirect() jalan (soft 404, redirect tanpa 307).

const drops = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  animationDelay: `${((i * 53) % 100) / 100}s`,
  animationDuration: `${0.7 + ((i * 29) % 50) / 100}s`,
}));

/** Buku yang halamannya dibalik, di atas latar blur dengan gerimis. */
function BookLoader() {
  return (
    <div role="status" aria-label="Memuat halaman" className="loader fixed inset-0 z-[60] grid place-items-center bg-background/60 backdrop-blur-md">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {drops.map((style, i) => (
          <span key={i} className="drizzle" style={style} />
        ))}
      </div>
      <div className="flex flex-col items-center gap-4">
        <div aria-hidden className="book">
          <div className="book-page book-left" />
          <div className="book-page book-right" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="book-leaf" style={{ animationDelay: `${i * 0.45}s` }} />
          ))}
        </div>
        <p className="kicker">Membuka halaman…</p>
      </div>
    </div>
  );
}

/** Garis progres tipis saat tautan internal diklik; loader buku hanya bila navigasi lebih dari 0,8 detik. */
export function NavProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [state, setState] = useState<"idle" | "loading" | "slow">("idle");

  // URL berubah = navigasi selesai (disesuaikan saat render, bukan di effect)
  const url = `${pathname}?${search}`;
  const [shownUrl, setShownUrl] = useState(url);
  if (url !== shownUrl) {
    setShownUrl(url);
    setState("idle");
  }

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || /\.(xml|png|ico|webmanifest|txt)$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // tautan #anchor / halaman sama
      setState("loading");
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (state === "idle") return;
    const slow = setTimeout(() => setState((s) => (s === "loading" ? "slow" : s)), 800);
    const giveUp = setTimeout(() => setState("idle"), 15_000); // navigasi gagal/dibatalkan
    return () => {
      clearTimeout(slow);
      clearTimeout(giveUp);
    };
  }, [state]);

  if (state === "idle") return null;
  return (
    <>
      <div aria-hidden className="nav-progress fixed inset-x-0 top-0 z-[70] h-0.5 origin-left bg-primary" />
      {state === "slow" && <BookLoader />}
    </>
  );
}
