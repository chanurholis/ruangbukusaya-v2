"use client";

// Pemilih sampul RBS CDN untuk editor ulasan: edisi sampul ulasan (sidebar) dan sisipan gambar sampul di isi tulisan.
import { useState } from "react";
import { Search } from "lucide-react";
import type { Editor } from "@tiptap/react";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/field-error";
import { CDN_BASE, coverAlt, coverCredit, coverKeyFromUrl, coverUrl, searchCovers, type Cover } from "@/lib/cdn";
import type { FigureAttrs } from "@/components/editor-figure";
import { slugify } from "@/lib/slug";
import { cn } from "@/lib/utils";

/** Gambar sampul kecil; rasio dari manifest agar petak tidak melompat saat gambar dimuat. */
function Thumb({ cover, className }: { cover: Cover; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pratinjau kecil di editor; sudah WebP 400 px dari CDN
    <img
      src={coverUrl(cover, "card")}
      alt=""
      width={cover.width}
      height={cover.height}
      loading="lazy"
      decoding="async"
      className={cn("h-auto w-full rounded bg-muted object-cover outline -outline-offset-1 outline-black/10", className)}
    />
  );
}

const editionLabel = (c: Cover) => [c.source, c.edition].filter(Boolean).join(" · ") || "Edisi utama";

/**
 * Sampul ulasan (sidebar editor): edisi yang cocok dengan judul buku. Kosong = otomatis (edisi utama/pilihan buku);
 * memilih edisi menyimpan URL JPG-nya di `cover_image`, yang diperiksa ulang di server.
 */
export function CoverChoice({
  covers,
  bookTitle,
  value,
  onChange,
}: {
  covers: Cover[];
  bookTitle: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const slug = slugify(bookTitle, "");
  if (!slug) return null;
  const editions = covers.filter((c) => c.bookSlug === slug);
  const chosen = editions.find((c) => c.key === coverKeyFromUrl(value)) ?? editions[0];

  return (
    <div className="rounded-2xl bg-muted/60 p-4">
      <p id="cover-label" className="kicker">
        Sampul
      </p>
      {editions.length === 0 ? (
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
          Sampul buku ini belum ada di RBS CDN, jadi ulasan memakai sampul tipografis. Periksa ejaan judul bila bukunya populer.
        </p>
      ) : (
        <div role="radiogroup" aria-labelledby="cover-label" className="mt-2 space-y-2">
          {editions.map((c) => {
            const checked = c === chosen;
            return (
              <button
                key={c.key}
                type="button"
                role="radio"
                aria-checked={checked}
                // Satu edisi saja: hanya pratinjau, tidak ada yang perlu dipilih
                disabled={editions.length === 1}
                onClick={() => onChange(coverUrl(c, "jpg", CDN_BASE))}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border bg-background p-2 text-left transition-colors disabled:cursor-default",
                  checked ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary/40"
                )}
              >
                <Thumb cover={c} className="w-10 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold">{c.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{editionLabel(c)}</span>
                </span>
              </button>
            );
          })}
          <p className="text-xs text-muted-foreground">
            {editions.length === 1 ? "Sampul otomatis dari RBS CDN." : "Pilih edisi sampul yang kamu baca."}
          </p>
        </div>
      )}
    </div>
  );
}

/** Teks kredit yang ikut tersimpan di figure: "Cover: Periplus — Edisi (Penerbit)". */
export const figureCredit = (c: Cover) => {
  const credit = coverCredit(c);
  return credit ? `Cover: ${credit}` : "";
};

/** Tab "Sampul CDN" di dialog gambar: cari sampul, isi alt & keterangan, sisipkan sebagai figure dengan kredit. */
export function CoverInsertForm({
  covers,
  editor,
  initialQuery,
  onClose,
}: {
  covers: Cover[];
  editor: Editor;
  initialQuery: string;
  onClose: () => void;
}) {
  // Figure yang sedang dipilih di editor: dialog dibuka untuk menggantinya
  const [current] = useState(() => (editor.isActive("figure") ? (editor.getAttributes("figure") as FigureAttrs) : null));
  const [query, setQuery] = useState(() => (current || !searchCovers(covers, initialQuery).length ? "" : initialQuery));
  const [selected, setSelected] = useState<Cover | null>(() => covers.find((c) => c.key === coverKeyFromUrl(current?.src)) ?? null);
  const [alt, setAlt] = useState(current?.alt ?? "");
  const [caption, setCaption] = useState(current?.caption ?? "");
  const [error, setError] = useState("");
  const hits = searchCovers(covers, query, 48);

  function pick(c: Cover) {
    // Alt mengikuti sampul baru, kecuali sudah diubah sendiri oleh penulis
    if (!alt.trim() || (selected && alt === coverAlt(selected))) setAlt(coverAlt(c));
    setSelected(c);
    setError("");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation(); // jangan ikut submit form ulasan
    if (!selected) return setError("Pilih salah satu sampul.");
    const attrs: FigureAttrs = {
      src: coverUrl(selected, "detail", CDN_BASE),
      alt: alt.trim().slice(0, 200) || coverAlt(selected),
      width: selected.width,
      height: selected.height,
      caption: caption.trim().slice(0, 200),
      credit: figureCredit(selected),
      creditUrl: selected.productUrl,
    };
    editor.chain().focus().insertContent({ type: "figure", attrs }).run();
    onClose();
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      <div className="relative">
        <label htmlFor="cover-search" className="sr-only">
          Cari sampul
        </label>
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          id="cover-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul atau penulis…"
          autoComplete="off"
          className="pl-9"
        />
      </div>

      {hits.length ? (
        <div
          role="radiogroup"
          aria-label="Sampul RBS CDN"
          aria-describedby={error ? "cover-pick-error" : undefined}
          className="-mx-1 grid max-h-64 grid-cols-3 gap-3 overflow-y-auto px-1 py-1 sm:grid-cols-4"
        >
          {hits.map((c) => (
            <button
              key={c.key}
              type="button"
              role="radio"
              aria-checked={selected?.key === c.key}
              aria-label={`${c.title}, ${editionLabel(c)}`}
              onClick={() => pick(c)}
              className={cn(
                "rounded-lg p-1 text-left transition-colors",
                selected?.key === c.key ? "bg-secondary ring-2 ring-primary" : "hover:bg-muted"
              )}
            >
              <Thumb cover={c} />
              <span className="mt-1 block line-clamp-2 text-[11px] font-semibold leading-tight">{c.title}</span>
              {!c.primary && <span className="block truncate text-[10px] text-muted-foreground">{c.edition ?? "Edisi lain"}</span>}
            </button>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
          Tidak ada sampul yang cocok dengan “{query}”.
        </p>
      )}
      <FieldError name="cover-pick" message={error} />

      {selected && (
        <div className="space-y-3">
          <div>
            <label htmlFor="cover-alt" className="text-[13px] font-semibold text-foreground/80">
              Teks alternatif
            </label>
            <Input id="cover-alt" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200} className="mt-1" />
          </div>
          <div>
            <label htmlFor="cover-caption" className="text-[13px] font-semibold text-foreground/80">
              Keterangan <span className="font-normal text-muted-foreground">(opsional)</span>
            </label>
            <Input
              id="cover-caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              maxLength={200}
              placeholder="mis. Edisi yang saya baca"
              className="mt-1"
            />
          </div>
          {figureCredit(selected) && <p className="text-xs text-muted-foreground">Kredit otomatis: {figureCredit(selected)}</p>}
        </div>
      )}

      <div className="flex justify-end">
        <button type="submit" className="btn-pill">
          {current ? "Ganti gambar" : "Sisipkan"}
        </button>
      </div>
    </form>
  );
}
