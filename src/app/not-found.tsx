import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Halaman tidak ditemukan", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <p className="kicker">404</p>
      <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-tight">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-[17px] text-muted-foreground">Mungkin tautannya salah atau ulasannya sudah dihapus.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/reviews" className="btn-pill">
          Jelajahi ulasan
        </Link>
        <Link href="/" className="inline-flex h-10 items-center rounded-full border border-border px-5 text-[15px] font-semibold transition-colors hover:bg-muted">
          Ke Beranda
        </Link>
      </div>
    </div>
  );
}
