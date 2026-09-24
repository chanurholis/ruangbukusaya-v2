import type { Metadata, Viewport } from "next";
import { Inter, Lora } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/constants";
import { Toaster } from "sonner";
import { TabBar, TopNav } from "@/components/tab-bar";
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
  themeColor: "#ffffff",
};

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
      <body className="flex min-h-full flex-col font-sans selection:bg-secondary">
        <TopNav />
        <main className="flex-1">{children}</main>

        {/* pb clears the floating tab bar (mobile only) */}
        <footer className="site-container pb-32 pt-10 text-center text-[13px] text-muted-foreground md:pb-10">
          &copy; {new Date().getFullYear()} Ruang Buku Saya &middot;{" "}
          <a href="https://instagram.com/ruangbukusaya" target="_blank" rel="noreferrer" className="hover:text-foreground">
            Kontak
          </a>
        </footer>

        <TabBar />
        <Toaster
          position="top-center"
          richColors
          closeButton
          offset={{ top: 72 }}
          mobileOffset={{ top: 16 }}
          toastOptions={{ className: "font-sans" }}
        />
      </body>
      {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
      )}
    </html>
  );
}
