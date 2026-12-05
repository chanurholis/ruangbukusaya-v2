"use client";

import dynamic from "next/dynamic";

/** Kerangka selama kode editor (Tiptap, ±200 kB) dimuat. */
function EditorSkeleton() {
  return (
    <div className="site-container animate-pulse pt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-x-12 lg:pt-12" aria-busy="true" aria-label="Memuat editor">
      <div className="space-y-4">
        <div className="h-3 w-40 rounded bg-muted" />
        <div className="h-9 w-4/5 rounded-lg bg-muted md:h-11" />
        <div className="h-5 w-3/5 rounded bg-muted" />
        <div className="mt-8 h-[50vh] rounded-2xl bg-muted/60" />
      </div>
      <div className="mt-6 hidden h-80 rounded-2xl bg-muted/60 lg:mt-0 lg:block" />
    </div>
  );
}

// Editor hanya di browser: draf dibaca dari localStorage saat state dibuat, dan Tiptap tidak ikut bundel awal halaman.
export const EditorClient = dynamic(() => import("./editor-form").then((m) => m.EditorForm), {
  ssr: false,
  loading: EditorSkeleton,
});
