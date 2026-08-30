import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="glass rounded-xl p-8">
        <h1 className="font-heading text-2xl font-bold text-foreground">404</h1>
        <p className="mt-2 text-xs text-muted-foreground">Halaman tidak ditemukan.</p>
        <Link
          href="/"
          className="btn-shine mt-4 inline-block rounded-md bg-primary px-4 py-2 text-[11px] font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all duration-300 hover:bg-primary/90"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
