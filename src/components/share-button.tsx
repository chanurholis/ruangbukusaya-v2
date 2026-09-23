"use client";

import { Share } from "lucide-react";

export function ShareButton({ title }: { title: string }) {
  async function share() {
    const url = location.href;
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(url);
    alert("Tautan disalin.");
  }

  return (
    <button type="button" onClick={share} className="btn-circle" aria-label="Bagikan">
      <Share className="size-5" aria-hidden />
    </button>
  );
}
