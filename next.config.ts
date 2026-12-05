import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  // Service worker (public/sw.js) harus selalu dicek ulang agar versi baru cepat terpasang
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
  // Font OG dibaca dengan readFile (src/lib/og.tsx), jadi tidak terlacak otomatis ke fungsi serverless
  outputFileTracingIncludes: {
    "/**/opengraph-image": ["./src/assets/fonts/*.woff"],
  },
};

export default nextConfig;
