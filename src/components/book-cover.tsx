// Komponen sampul buku terpusat (PRD F1): sampul RBS CDN bila buku ada di manifest, selain itu sampul tipografis.
import { findCover, type CoverRef } from "@/lib/cover-index";
import { coverAlt, coverCredit, coverSources, type Cover } from "@/lib/cdn";
import { cn } from "@/lib/utils";
import { CoverImage } from "@/components/cover-image";
import { CoverPlaceholder } from "@/components/reading";

export async function BookCover({
  title,
  bookSlug,
  edition,
  image,
  color,
  size = "sm",
  variant = size === "lg" ? "detail" : "card",
  className,
  placeholderClassName,
  alt,
  preload,
}: CoverRef & {
  /** Warna sampul tipografis dari jurnal bacaan. */
  color?: string | null;
  /** sm: daftar (w-12); lg: sampul besar (w-28/36), juga ukuran teks sampul tipografis. */
  size?: "sm" | "lg";
  /** Varian file CDN; default card (400 px) untuk sm, detail untuk lg. */
  variant?: "card" | "detail";
  className?: string;
  /** Kelas tambahan khusus sampul tipografis (padding, ukuran teks). */
  placeholderClassName?: string;
  /** Default "Cover buku <Judul> karya <Penulis>"; isi "" bila judul buku sudah tertulis di sebelah gambar. */
  alt?: string;
  preload?: boolean;
}) {
  const cover = await findCover({ title, bookSlug, edition, image });
  const lg = size === "lg";
  const placeholder = <CoverPlaceholder title={title} color={color} size={size} className={cn(className, placeholderClassName)} />;
  if (!cover) return placeholder;
  return (
    <CoverImage
      sources={coverSources(cover, variant)}
      alt={alt ?? coverAlt(cover)}
      width={cover.width}
      height={cover.height}
      preload={preload}
      fallback={placeholder}
      className={cn(
        "shrink-0 shadow-md shadow-black/10 outline -outline-offset-1 outline-black/10 dark:outline-white/10",
        lg ? "w-28 rounded-lg md:w-36" : "w-12 rounded-md",
        className
      )}
    />
  );
}

/** Sampul buku di rak bacaan (kartu & linimasa jurnal); judul selalu tertulis di sebelahnya, jadi alt kosong. */
export function ReadingCover({
  reading,
  className = "w-14",
  placeholderClassName,
}: {
  reading: { title: string; cover: string | null; book_slug: string | null; book_cover_edition: string | null };
  className?: string;
  placeholderClassName?: string;
}) {
  return (
    <BookCover
      title={reading.title}
      bookSlug={reading.book_slug}
      edition={reading.book_cover_edition}
      color={reading.cover}
      alt=""
      className={className}
      placeholderClassName={placeholderClassName}
    />
  );
}

/** "Cover: Periplus — English translation (PRH SEA)", sumber ditautkan ke halaman produknya (PRD F4). */
export function CoverCredit({ cover, className }: { cover: Cover; className?: string }) {
  const credit = coverCredit(cover);
  if (!credit) return null;
  const rest = credit.slice((cover.source ?? "").length);
  return (
    <p className={cn("text-xs leading-relaxed text-muted-foreground", className)}>
      Cover:{" "}
      {cover.source && cover.productUrl ? (
        <a href={cover.productUrl} target="_blank" rel="nofollow noopener noreferrer" className="underline decoration-border underline-offset-2 hover:text-primary hover:decoration-primary">
          {cover.source}
        </a>
      ) : (
        cover.source
      )}
      {cover.source ? rest : credit}
    </p>
  );
}
