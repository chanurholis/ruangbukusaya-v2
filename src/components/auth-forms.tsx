"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/field-error";
import { useForm } from "@/hooks/use-form";
import { authClient, authError, nextPath } from "@/lib/auth-client";
import { validateEmail, validateLogin, validatePassword, validateRegister } from "@/lib/validation";

type FieldProps = React.ComponentProps<"input"> & { label: string; error?: string; hint?: string };

function Field({ label, error, hint, ...input }: FieldProps) {
  return (
    <div>
      <label htmlFor={input.id} className="kicker">
        {label}
      </label>
      <Input className="mt-1.5 h-11" {...input} />
      {error ? (
        <FieldError name={input.id!} message={error} />
      ) : (
        hint && <p className="mt-1.5 text-[13px] text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

function Submit({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={loading} className="btn-pill h-11 w-full">
      {loading ? "Memproses…" : children}
    </button>
  );
}

function GoogleButton() {
  const [loading, setLoading] = useState(false);
  return (
    <>
      <button
        type="button"
        disabled={loading}
        onClick={() => {
          setLoading(true);
          authClient.signIn.social({ provider: "google", callbackURL: nextPath() });
        }}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-border bg-background text-[15px] font-semibold transition-colors hover:bg-muted disabled:opacity-50"
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.34-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        {loading ? "Mengalihkan…" : "Lanjutkan dengan Google"}
      </button>
      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        atau dengan email
        <span className="h-px flex-1 bg-border" />
      </div>
    </>
  );
}

/** Jalankan aksi async dengan status loading; error ditampilkan lewat toast. */
function useAction() {
  const [loading, setLoading] = useState(false);
  async function run(fn: () => Promise<string | void>) {
    setLoading(true);
    const error = await fn();
    setLoading(false);
    if (error) toast.error(error);
  }
  return { loading, run };
}

export function LoginForm({ google }: { google: boolean }) {
  const router = useRouter();
  const { loading, run } = useAction();
  const form = useForm({ email: "", password: "" }, validateLogin);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.check()) return;
    run(async () => {
      const { data, error } = await authClient.signIn.email(form.values);
      if (error) return authError(error);
      toast.success(`Selamat datang kembali, ${data.user.name}!`);
      router.replace(nextPath());
      router.refresh();
    });
  }

  return (
    <>
      {google && <GoogleButton />}
      <form noValidate onSubmit={onSubmit} className="space-y-4">
        <Field {...form.field("email")} type="email" label="Email" autoComplete="email" placeholder="nama@email.com" error={form.errors.email} />
        <div>
          <Field {...form.field("password")} type="password" label="Kata sandi" autoComplete="current-password" error={form.errors.password} />
          <Link href="/forgot-password" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
            Lupa kata sandi?
          </Link>
        </div>
        <Submit loading={loading}>Masuk</Submit>
      </form>
    </>
  );
}

export function RegisterForm({ google }: { google: boolean }) {
  const router = useRouter();
  const { loading, run } = useAction();
  const form = useForm({ name: "", email: "", password: "" }, validateRegister);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.check()) return;
    run(async () => {
      const { error } = await authClient.signUp.email({ ...form.values, name: form.values.name.trim() });
      if (error) return authError(error);
      toast.success("Akun berhasil dibuat. Selamat bergabung!");
      router.replace(nextPath());
      router.refresh();
    });
  }

  return (
    <>
      {google && <GoogleButton />}
      <form noValidate onSubmit={onSubmit} className="space-y-4">
        <Field {...form.field("name")} label="Nama" autoComplete="name" placeholder="Nama yang tampil di ulasan" error={form.errors.name} />
        <Field {...form.field("email")} type="email" label="Email" autoComplete="email" placeholder="nama@email.com" error={form.errors.email} />
        <Field
          {...form.field("password")}
          type="password"
          label="Kata sandi"
          autoComplete="new-password"
          hint="Minimal 8 karakter."
          error={form.errors.password}
        />
        <Submit loading={loading}>Daftar</Submit>
      </form>
    </>
  );
}

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  const { loading, run } = useAction();
  const form = useForm({ email: "" }, validateEmail);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.check()) return;
    run(async () => {
      const { error } = await authClient.requestPasswordReset({ email: form.values.email, redirectTo: "/reset-password" });
      if (error) return authError(error);
      toast.success("Tautan reset dikirim.");
      setSent(true);
    });
  }

  if (sent) {
    return (
      <p className="rounded-2xl bg-secondary px-4 py-3 text-sm leading-relaxed text-secondary-foreground">
        Jika <strong>{form.values.email}</strong> terdaftar, tautan untuk mengatur ulang kata sandi sudah dikirim. Periksa kotak masuk Anda.
      </p>
    );
  }
  return (
    <form noValidate onSubmit={onSubmit} className="space-y-4">
      <Field {...form.field("email")} type="email" label="Email" autoComplete="email" placeholder="nama@email.com" error={form.errors.email} />
      <Submit loading={loading}>Kirim tautan reset</Submit>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const { loading, run } = useAction();
  const form = useForm({ password: "" }, validatePassword);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.check()) return;
    run(async () => {
      const { error } = await authClient.resetPassword({ newPassword: form.values.password, token });
      if (error) return authError(error);
      toast.success("Kata sandi berhasil diubah. Silakan masuk.");
      router.replace("/login");
    });
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-4">
      <Field
        {...form.field("password")}
        type="password"
        label="Kata sandi baru"
        autoComplete="new-password"
        hint="Minimal 8 karakter."
        error={form.errors.password}
      />
      <Submit loading={loading}>Simpan kata sandi</Submit>
    </form>
  );
}

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await authClient.signOut();
        toast.success("Kamu sudah keluar. Sampai jumpa!");
        router.replace("/");
        router.refresh();
      }}
      className="h-11 w-full rounded-full border border-border text-[15px] font-semibold text-destructive transition-colors hover:bg-muted"
    >
      Keluar
    </button>
  );
}
