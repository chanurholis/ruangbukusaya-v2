"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/field-error";
import { useForm } from "@/hooks/use-form";
import { authClient, authError } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  DELETE_PHRASE,
  validateDeleteAccount,
  validateName,
  validatePasswordChange,
  isValid,
} from "@/lib/validation";
import { updateJournalVisibility, updateName } from "../actions";

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="text-[13px] font-semibold text-foreground/80">
      {children}
    </label>
  );
}

const secondary =
  "inline-flex h-10 items-center justify-center rounded-full border border-border px-5 text-sm font-semibold transition-colors hover:bg-muted disabled:opacity-50";

export function NameForm({ name }: { name: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const form = useForm({ name }, validateName);
  const unchanged = form.values.name.trim() === name;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.check()) return;
    start(async () => {
      const r = await updateName(form.values);
      if (r.ok) {
        toast.success(r.message);
        router.refresh();
      } else {
        toast.error(r.message ?? "Periksa kembali isian yang ditandai.");
        if (r.errors) form.setErrors(r.errors);
      }
    });
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="flex-1">
        <label htmlFor="name" className="sr-only">
          Nama tampilan
        </label>
        <Input {...form.field("name")} autoComplete="name" className="h-10" />
        <FieldError name="name" message={form.errors.name} />
      </div>
      <button type="submit" disabled={pending || unchanged} className="btn-pill">
        {pending ? "Menyimpan…" : "Simpan nama"}
      </button>
    </form>
  );
}

export function JournalVisibility({ initial, username }: { initial: boolean; username: string }) {
  const [on, setOn] = useState(initial);
  const [pending, start] = useTransition();

  function toggle() {
    const next = !on;
    setOn(next);
    start(async () => {
      const r = await updateJournalVisibility(next);
      if (r.ok) toast.success(r.message);
      else {
        setOn(!next);
        toast.error(r.message ?? "Gagal menyimpan.");
      }
    });
  }

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="text-sm">
        <p id="journal-label" className="font-semibold">
          Tampilkan jurnal di profil publik
        </p>
        <Link href={`/author/${username}`} className="text-primary hover:underline">
          Lihat profil publik →
        </Link>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby="journal-label"
        disabled={pending}
        onClick={toggle}
        className={cn(
          "relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-60",
          on ? "bg-primary" : "bg-muted-foreground/30"
        )}
      >
        <span className={cn("absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform", on && "translate-x-5")} />
      </button>
    </div>
  );
}

export function PasswordForm() {
  const [loading, setLoading] = useState(false);
  const form = useForm({ currentPassword: "", newPassword: "" }, validatePasswordChange);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.check()) return;
    setLoading(true);
    const { error } = await authClient.changePassword({ ...form.values, revokeOtherSessions: true });
    setLoading(false);
    if (error) {
      if (error.code === "INVALID_PASSWORD") form.setErrors({ currentPassword: "Kata sandi saat ini salah." });
      toast.error(authError(error));
      return;
    }
    form.reset();
    toast.success("Kata sandi diganti. Perangkat lain sudah dikeluarkan.");
  }

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <div>
        <Label htmlFor="currentPassword">Kata sandi saat ini</Label>
        <Input {...form.field("currentPassword")} type="password" autoComplete="current-password" className="mt-1 h-10" />
        <FieldError name="currentPassword" message={form.errors.currentPassword} />
      </div>
      <div>
        <Label htmlFor="newPassword">Kata sandi baru</Label>
        <Input {...form.field("newPassword")} type="password" autoComplete="new-password" className="mt-1 h-10" />
        <FieldError name="newPassword" message={form.errors.newPassword} />
      </div>
      <button type="submit" disabled={loading} className={cn(secondary, "sm:col-span-2 sm:justify-self-start")}>
        {loading ? "Menyimpan…" : "Ganti kata sandi"}
      </button>
    </form>
  );
}

export function DeleteAccountForm({ needsPassword }: { needsPassword: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const form = useForm(
    { confirm: "", password: "" },
    (v) => ({ ...validateDeleteAccount(v), ...(needsPassword && !v.password && { password: "Kata sandi wajib diisi." }) }),
    "delete-"
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.check()) return;
    setLoading(true);
    const { error } = await authClient.deleteUser(needsPassword ? { password: form.values.password } : {});
    if (error) {
      setLoading(false);
      if (error.code === "INVALID_PASSWORD") form.setErrors({ password: "Kata sandi salah." });
      toast.error(authError(error));
      return;
    }
    toast.success("Akunmu sudah dihapus. Terima kasih sudah membaca bersama kami.");
    router.replace("/");
    router.refresh();
  }

  const ready = isValid(validateDeleteAccount(form.values));

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-4">
      <div>
        <Label htmlFor="delete-confirm">
          Ketik <span className="font-mono text-destructive">{DELETE_PHRASE}</span> untuk konfirmasi
        </Label>
        <Input {...form.field("confirm")} autoComplete="off" className="mt-1 h-10" />
        <FieldError name="delete-confirm" message={form.errors.confirm} />
      </div>
      {needsPassword && (
        <div>
          <Label htmlFor="delete-password">Kata sandi</Label>
          <Input {...form.field("password")} type="password" autoComplete="current-password" className="mt-1 h-10" />
          <FieldError name="delete-password" message={form.errors.password} />
        </div>
      )}
      <button
        type="submit"
        disabled={loading || !ready}
        className="inline-flex h-10 items-center rounded-full bg-destructive px-5 text-sm font-semibold text-white dark:bg-red-700 transition-opacity hover:opacity-90 disabled:opacity-40"
      >
        {loading ? "Menghapus…" : "Hapus akun permanen"}
      </button>
    </form>
  );
}
