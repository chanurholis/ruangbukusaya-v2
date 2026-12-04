"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { cn } from "@/lib/utils";

/** Hapus ulasan milik sendiri (DELETE /api/reviews/[id]); `redirectTo` dipakai bila halaman saat ini ikut hilang. */
export function DeleteReviewButton({
  id,
  title,
  redirectTo,
  label,
  className,
}: {
  id: string;
  title: string;
  redirectTo?: string;
  label?: string;
  className?: string;
}) {
  const router = useRouter();

  async function remove() {
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(result.message || "Gagal menghapus ulasan.");
        return;
      }
      toast.success("Ulasan dihapus.");
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch {
      toast.error("Gagal terhubung ke server.");
    }
  }

  return (
    <ConfirmDialog
      title="Hapus ulasan?"
      description={
        <>
          “{title}” akan dihapus permanen dan tautannya tidak bisa dibuka lagi.
        </>
      }
      confirmLabel="Hapus ulasan"
      onConfirm={remove}
      trigger={
        <button
          type="button"
          aria-label={label ? undefined : `Hapus ${title}`}
          className={cn(
            "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border px-3 text-[13px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-destructive",
            className
          )}
        >
          <Trash2 className="size-3.5" aria-hidden />
          {label}
        </button>
      }
    />
  );
}
