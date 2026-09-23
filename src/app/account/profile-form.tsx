"use client";

import { useState, useTransition } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar } from "@/components/avatar";
import { FieldError } from "@/components/field-error";
import { useForm } from "@/hooks/use-form";
import { AVATARS, validateProfile, type ProfileInput } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { updateProfile } from "./actions";

const statusIdeas = [
  "📖 Sedang tenggelam dalam novel",
  "☕ Membaca sambil ngopi sore",
  "🎯 Target 12 buku tahun ini",
  "🌙 Pembaca tengah malam",
  "📚 Tumpukan buku belum dibaca makin tinggi",
];

export function ProfileForm({ name, avatar, status }: { name: string; avatar: string | null; status: string | null }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const form = useForm<ProfileInput>({ avatar: avatar ?? "", status: status ?? "" }, validateProfile);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.check()) return;
    start(async () => {
      const r = await updateProfile(form.values);
      if (r.ok) {
        toast.success(r.message);
        setOpen(false);
      } else {
        toast.error(r.message ?? "Periksa kembali isian yang ditandai.");
        if (r.errors) form.setErrors(r.errors);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold transition-colors hover:bg-muted">
        <Pencil className="size-3.5" aria-hidden />
        Ubah profil
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto p-5 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-extrabold">Ubah profil</DialogTitle>
          <DialogDescription>Pilih avatar dan tulis status yang tampil di profil publikmu.</DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={onSubmit} className="space-y-5">
          <fieldset>
            <legend className="text-[13px] font-semibold text-foreground/80">Avatar</legend>
            <div className="mt-2 flex items-center gap-4">
              <Avatar name={name} emoji={form.values.avatar} className="size-16 text-3xl" />
              <p className="text-sm text-muted-foreground">
                {form.values.avatar ? "Keren! Pilih lagi untuk mengganti." : "Saat ini memakai inisial nama."}
              </p>
            </div>
            <div className="mt-3 grid grid-cols-6 gap-2" role="radiogroup" aria-label="Pilih avatar">
              {[{ e: "", label: "Inisial" }, ...AVATARS.map((e) => ({ e, label: e }))].map(({ e, label }) => (
                <button
                  key={label}
                  type="button"
                  role="radio"
                  aria-checked={form.values.avatar === e}
                  aria-label={e ? `Avatar ${e}` : "Pakai inisial nama"}
                  onClick={() => form.set("avatar", e)}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-xl border text-2xl transition hover:scale-110 hover:bg-muted",
                    form.values.avatar === e ? "border-primary bg-secondary ring-2 ring-primary/30" : "border-border",
                    !e && "text-[11px] font-bold text-muted-foreground"
                  )}
                >
                  {e || "Aa"}
                </button>
              ))}
            </div>
            <FieldError name="avatar" message={form.errors.avatar} />
          </fieldset>

          <div>
            <label htmlFor="status" className="text-[13px] font-semibold text-foreground/80">
              Status <span className="font-normal text-muted-foreground">(opsional)</span>
            </label>
            <Textarea {...form.field("status")} rows={2} placeholder="Lagi baca apa? Lagi merasa apa?" className="mt-1" />
            <div className="flex gap-4">
              <FieldError name="status" message={form.errors.status} />
              <span
                className={cn(
                  "mt-1.5 ml-auto text-xs tabular-nums",
                  form.values.status.trim().length > 140 ? "text-destructive" : "text-muted-foreground"
                )}
              >
                {form.values.status.trim().length}/140
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {statusIdeas.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => form.set("status", idea)}
                  className="rounded-full bg-muted px-3 py-1 text-xs font-medium transition-colors hover:bg-secondary hover:text-primary"
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={pending} className="btn-pill w-full">
            {pending ? "Menyimpan…" : "Simpan profil"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
