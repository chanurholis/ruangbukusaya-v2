"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Gambar sampul dengan rantai cadangan (PRD F3): tiap `sources` dicoba berurutan (jsDelivr → proxy Vercel),
 * lalu `fallback` (sampul tipografis) bila semuanya gagal. `unoptimized`: CDN sudah menyajikan WebP berukuran pas,
 * jadi tidak perlu lewat optimasi gambar Vercel. Lebar & tinggi asli dari manifest menjaga rasio (tanpa CLS).
 */
export function CoverImage({
  sources,
  alt,
  width,
  height,
  className,
  preload,
  fallback,
}: {
  sources: string[];
  alt: string;
  width: number;
  height: number;
  className?: string;
  /** Sampul utama di atas lipatan (LCP): dimuat lebih dulu. */
  preload?: boolean;
  fallback: React.ReactNode;
}) {
  const [failed, setFailed] = useState(0);
  if (failed >= sources.length) return fallback;
  return (
    <Image
      src={sources[failed]}
      alt={alt}
      width={width}
      height={height}
      unoptimized
      preload={preload && failed === 0}
      loading={preload ? undefined : "lazy"}
      onError={() => setFailed((n) => n + 1)}
      className={cn("h-auto bg-muted object-cover", className)}
    />
  );
}
