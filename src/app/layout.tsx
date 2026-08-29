import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Lora } from "next/font/google";
import Link from "next/link";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/constants";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const serif = Lora({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    creator: "@ucingsunda",
  },
  alternates: { canonical: SITE_URL },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground selection:bg-primary/10 selection:text-primary">
        {/* Navbar */}
        <header className="sticky top-0 z-40 border-b border-border/80 bg-card/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
            <Link href="/" className="group flex items-center gap-2">
              {/* <span className="flex h-7 w-7 items-center justify-center rounded bg-primary font-serif text-sm font-bold text-primary-foreground shadow-xs"> */}
              {/*   R */}
              {/* </span> */}
              <span className="font-serif text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                Ruang Buku Saya
              </span>
            </Link>

            <nav className="flex items-center gap-3 text-xs font-semibold">
              <Link href="/" className="text-muted-foreground transition-colors hover:text-primary">
                Beranda
              </Link>
              <Link href="/reviews" className="text-muted-foreground transition-colors hover:text-primary">
                Ulasan
              </Link>
              <Link
                href="/editor"
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-95"
              >
                + Tulis
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="mt-auto border-t border-border bg-card py-6 text-xs text-muted-foreground">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-foreground">Ruang Buku Saya</span>
              <span>&middot; Ulasan &amp; Resensi Sastra</span>
            </div>
            <div className="flex items-center gap-4 font-medium">
              <Link href="/" className="transition-colors hover:text-primary">Beranda</Link>
              <Link href="/reviews" className="transition-colors hover:text-primary">Ulasan</Link>
              <Link href="/editor" className="transition-colors hover:text-primary">Tulis</Link>
              <a href="https://x.com/ucingsunda" target="_blank" rel="noreferrer" className="transition-colors hover:text-primary">
                Kontak
              </a>
            </div>
            <div>&copy; {new Date().getFullYear()} Ruang Buku Saya</div>
          </div>
        </footer>
      </body>
      {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
      )}
    </html>
  );
}
