"use client";

import { useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

/** Pengganti window.confirm(): dialog konfirmasi untuk aksi yang tidak bisa dibatalkan. */
export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel = "Hapus",
  onConfirm,
}: {
  trigger: React.ReactElement<Record<string, unknown>>;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  onConfirm: () => unknown;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="p-5 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-lg font-extrabold">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="mt-2 flex justify-end gap-2">
          <DialogClose className="inline-flex h-10 items-center rounded-full border border-border px-4 text-sm font-semibold transition-colors hover:bg-muted">
            Batal
          </DialogClose>
          <button
            type="button"
            disabled={busy}
            onClick={confirm}
            className="inline-flex h-10 items-center rounded-full bg-destructive px-4 text-sm font-semibold text-white dark:bg-red-700 transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Memproses…" : confirmLabel}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
