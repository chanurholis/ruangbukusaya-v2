import { cn } from "@/lib/utils";

export function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** Avatar: emoji pilihan pengguna, atau inisial nama. Ukuran lewat className (mis. size-10 text-sm). */
export function Avatar({ name, emoji, className }: { name: string; emoji?: string | null; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-extrabold",
        emoji ? "bg-secondary" : "bg-gradient-to-br from-primary to-blue-900 text-white",
        className
      )}
    >
      {emoji || initials(name)}
    </span>
  );
}
