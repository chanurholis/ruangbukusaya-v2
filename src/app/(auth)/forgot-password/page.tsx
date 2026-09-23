import Link from "next/link";
import type { Metadata } from "next";
import { ForgotForm } from "@/components/auth-forms";
import { AuthHeading } from "../heading";

export const metadata: Metadata = { title: "Lupa kata sandi" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading title="Lupa kata sandi">Masukkan email akunmu, kami kirimkan tautan untuk mengatur ulang kata sandi.</AuthHeading>
      <ForgotForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Ingat kata sandi?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Masuk
        </Link>
      </p>
    </>
  );
}
