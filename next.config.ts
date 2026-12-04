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
  // Font OG dibaca dengan readFile (src/lib/og.tsx), jadi tidak terlacak otomatis ke fungsi serverless
  outputFileTracingIncludes: {
    "/**/opengraph-image": ["./src/assets/fonts/*.woff"],
  },
};

export default nextConfig;
