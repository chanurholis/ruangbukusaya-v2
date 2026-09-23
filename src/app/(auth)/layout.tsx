import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, PenLine, Save, Sparkles } from "lucide-react";

export const metadata: Metadata = { robots: { index: false } };

const perks = [
  { icon: PenLine, text: "Editor teks lengkap: subjudul, kutipan, daftar, tautan, gambar" },
  { icon: Save, text: "Draf tersimpan otomatis, tulisan tidak hilang" },
  { icon: Sparkles, text: "Gratis, cukup daftar dengan email atau Google" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-container">
      <div className="pt-4 md:hidden">
        <Link href="/" className="btn-circle" aria-label="Kembali ke beranda">
          <ChevronLeft className="size-6" aria-hidden />
        </Link>
      </div>

      <div className="md:pt-14 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:pt-20">
        {/* Desktop: sisi kiri sejajar navbar */}
        <section className="hidden lg:block">
          <p className="kicker text-primary">Ruang Buku Saya</p>
          <h2 className="mt-3 text-[40px] font-extrabold leading-[1.1] tracking-tight">
            Tulis dan bagikan ulasan buku favoritmu.
          </h2>
          <ul className="mt-8 space-y-4">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[15px] text-muted-foreground">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                  <Icon className="size-4" aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </section>

        <div className="mx-auto w-full max-w-md pt-8 md:rounded-3xl md:border md:border-border md:p-10 md:shadow-sm lg:mr-0">
          {children}
        </div>
      </div>
    </div>
  );
}
