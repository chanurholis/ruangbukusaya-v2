import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Link from "next/link";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/constants";
import "./globals.css";

const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const heading = Space_Grotesk({
  variable: "--font-heading",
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
    <html lang="id" className={`${sans.variable} ${heading.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans selection:bg-primary/20 selection:text-primary">
        {/* Floating Glass Navbar */}
        <header className="sticky top-0 z-40 px-3 pt-2 sm:px-5">
          <div className="glass mx-auto flex max-w-5xl items-center justify-between rounded-xl px-4 py-2">
            <Link href="/" className="group flex items-center gap-2">
              <span className="font-heading text-sm font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                <span className="sm:hidden">RBS</span>
                <span className="hidden sm:inline">Ruang Buku Saya</span>
              </span>
            </Link>

            <nav className="flex items-center gap-3 text-[11px] font-semibold">
              <Link href="/" className="text-muted-foreground transition-all duration-300 hover:text-foreground">
                Beranda
              </Link>
              <Link href="/reviews" className="text-muted-foreground transition-all duration-300 hover:text-foreground">
                Ulasan
              </Link>
              <Link
                href="/editor"
                className="btn-shine rounded-md bg-primary px-3 py-1.5 text-[11px] font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all duration-300 hover:bg-primary/90 hover:shadow-primary/30 active:scale-95"
              >
                + Tulis Ulasan
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="mt-auto px-3 pb-3 sm:px-5">
          <div className="glass mx-auto max-w-5xl rounded-xl px-4 py-4 text-[11px] text-muted-foreground">
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <div className="flex items-center gap-2">
                <span className="font-heading font-bold text-foreground">Ruang Buku Saya</span>
                <span>&middot; Ulasan &amp; Resensi Sastra</span>
              </div>
              <div className="flex items-center gap-5 font-medium">
                <Link href="/" className="transition-all duration-300 hover:text-foreground">Beranda</Link>
                <Link href="/reviews" className="transition-all duration-300 hover:text-foreground">Ulasan</Link>
                <Link href="/editor" className="transition-all duration-300 hover:text-foreground">Tulis</Link>
                <a href="https://x.com/ucingsunda" target="_blank" rel="noreferrer" className="transition-all duration-300 hover:text-foreground">
                  Kontak
                </a>
              </div>
              <div>&copy; {new Date().getFullYear()} Ruang Buku Saya</div>
            </div>
          </div>
        </footer>
      </body>
      {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
      )}
    </html>
  );
}
