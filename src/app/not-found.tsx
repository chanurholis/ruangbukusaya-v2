import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="font-serif text-3xl font-bold text-foreground">404</h1>
      <p className="mt-2 text-sm text-muted-foreground">Halaman tidak ditemukan.</p>
      <Link
        href="/"
        className="mt-4 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
