import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="glass rounded-2xl p-10">
        <h1 className="font-heading text-4xl font-bold text-foreground">404</h1>
        <p className="mt-3 text-sm text-muted-foreground">Halaman tidak ditemukan.</p>
        <Link
          href="/"
          className="btn-shine mt-6 inline-block rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300 hover:bg-primary/90"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
