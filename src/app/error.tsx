"use client";

import { useEffect } from "react";
import Link from "next/link";

// Batas error untuk semua halaman (mis. database sedang bermasalah). Layout & navigasi tetap tampil.
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <p className="kicker">Terjadi kesalahan</p>
      <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-tight">Halaman gagal dimuat</h1>
      <p className="mt-2 text-[17px] text-muted-foreground">
        Maaf, ada gangguan di sisi kami. Coba muat ulang sebentar lagi.
      </p>
      {error.digest && <p className="mt-2 font-mono text-xs text-muted-foreground">Kode: {error.digest}</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn-pill">
          Coba lagi
        </button>
        <Link href="/" className="inline-flex h-10 items-center rounded-full border border-border px-5 text-[15px] font-semibold transition-colors hover:bg-muted">
          Ke Beranda
        </Link>
      </div>
    </div>
  );
}
