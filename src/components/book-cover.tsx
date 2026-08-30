import Image from "next/image";

/**
 * Book cover with SVG illustration fallback.
 * Sizes: "sm" (card top), "md" (detail sidebar), "lg" (hero).
 */
const sizes = {
  sm: "h-28 w-full",
  md: "aspect-[3/4] w-24",
  lg: "aspect-[3/4] w-36 lg:w-44",
} as const;

export function BookCover({
  src,
  title,
  author,
  size = "sm",
  className = "",
}: {
  src?: string | null;
  title: string;
  author?: string | null;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const sizeClass = sizes[size];

  if (src) {
    return (
      <div className={`${sizeClass} relative overflow-hidden rounded-lg ${className}`}>
        <Image
          src={src}
          alt={title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes={size === "sm" ? "(max-width:640px) 100vw, 33vw" : "224px"}
        />
      </div>
    );
  }

  // Fallback illustration
  return (
    <div
      className={`${sizeClass} flex flex-col items-center justify-center gap-1.5 rounded-lg bg-gradient-to-br from-primary/15 via-primary/5 to-transparent ${
        size === "sm" ? "transition-transform duration-300 group-hover:scale-105" : ""
      } ${className}`}
    >
      {/* Book SVG icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`text-primary/30 ${size === "sm" ? "size-6" : "size-8"}`}
      >
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
        <path d="M8 7h6" />
        <path d="M8 11h4" />
      </svg>
      <span className={`font-heading font-bold text-foreground/30 px-2 text-center leading-tight ${size === "sm" ? "text-[10px]" : "text-[11px]"}`}>
        {title}
      </span>
      {author && size !== "sm" && (
        <span className="text-[10px] text-muted-foreground/50">{author}</span>
      )}
    </div>
  );
}
