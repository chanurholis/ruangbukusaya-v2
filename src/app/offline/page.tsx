import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import { RetryButton, SavedPages } from "./saved-pages";

// Ditampilkan service worker (public/sw.js) saat offline dan halaman belum tersimpan.
export const metadata: Metadata = { title: "Sedang offline", robots: { index: false } };

export default function OfflinePage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <WifiOff className="size-6" aria-hidden />
      </span>
      <h1 className="mt-5 text-[30px] font-extrabold leading-tight tracking-tight">Kamu sedang offline</h1>
      <p className="mt-2 text-[17px] text-muted-foreground">
        Halaman ini belum tersimpan di perangkatmu. Periksa koneksi internet, lalu coba lagi.
      </p>
      <RetryButton />
      <SavedPages />
    </div>
  );
}
