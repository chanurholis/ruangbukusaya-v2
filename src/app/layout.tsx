import type { Metadata, Viewport } from "next";
import { Inter, Lora } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, OG_BASE } from "@/lib/constants";
import { Suspense } from "react";
import { TabBar, TopNav } from "@/components/tab-bar";
import { NavProgress } from "@/components/nav-progress";
import { AppToaster, ThemeToggle } from "@/components/theme-toggle";
import { SwRegister } from "@/components/sw-register";
import { THEME_COLORS, THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const serif = Lora({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  viewportFit: "cover",
  // Diganti skrip tema saat mode gelap aktif
  themeColor: THEME_COLORS.light,
};

// Tanpa canonical/og:url di sini: nilai layout diwarisi setiap halaman, jadi tiap halaman mengisi miliknya sendiri.
// twitter:title/description sengaja kosong agar X memakai og:title/og:description halaman.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { ...OG_BASE, type: "website", title: SITE_NAME, description: SITE_DESCRIPTION },
  twitter: { card: "summary_large_image", creator: "@ucingsunda" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: THEME_SCRIPT menambah kelas .dark & color-scheme sebelum hydration
    <html lang="id" className={`${sans.variable} ${serif.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col font-sans selection:bg-secondary">
        {/* Suspense hanya untuk useSearchParams di NavProgress, tidak membungkus halaman */}
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        <TopNav />
        <main className="flex-1">{children}</main>

        {/* pb clears the floating tab bar (mobile only) */}
        <footer className="site-container pb-32 pt-10 text-center text-[13px] text-muted-foreground md:pb-10">
          &copy; {new Date().getFullYear()} Ruang Buku Saya &middot;{" "}
          <a href="https://instagram.com/ruangbukusaya" target="_blank" rel="noreferrer" className="hover:text-foreground">
            Kontak
          </a>{" "}
          &middot;{" "}
          <a href="/feed.xml" className="hover:text-foreground">
            RSS
          </a>
          <ThemeToggle className="mx-auto mt-4 flex w-fit" />
        </footer>

        <TabBar />
        <AppToaster />
        <SwRegister />
      </body>
      {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
      )}
    </html>
  );
}
