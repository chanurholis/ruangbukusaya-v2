import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <p className="kicker">404</p>
      <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-tight">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-[17px] text-muted-foreground">Mungkin tautannya salah atau ulasannya sudah dihapus.</p>
      <Link href="/" className="btn-pill mt-6">
        Kembali ke Beranda
      </Link>
    </div>
  );
}
