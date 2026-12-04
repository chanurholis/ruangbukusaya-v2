"use client";

import { Share } from "lucide-react";
import { toast } from "sonner";

export function ShareButton({ title, variant = "circle" }: { title: string; variant?: "circle" | "pill" }) {
  async function share() {
    const url = location.href;
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Tautan disalin.");
    } catch {
      toast.error("Tautan gagal disalin. Salin dari bilah alamat, ya.");
    }
  }

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={share}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-border bg-background text-sm font-semibold transition-colors hover:bg-muted"
      >
        <Share className="size-4" aria-hidden />
        Bagikan ulasan
      </button>
    );
  }
  return (
    <button type="button" onClick={share} className="btn-circle" aria-label="Bagikan">
      <Share className="size-5" aria-hidden />
    </button>
  );
}
