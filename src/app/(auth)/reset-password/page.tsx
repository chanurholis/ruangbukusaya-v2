import Link from "next/link";
import type { Metadata } from "next";
import { ResetForm } from "@/components/auth-forms";
import { AuthHeading } from "../heading";

export const metadata: Metadata = { title: "Atur ulang kata sandi" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;

  if (!token || error) {
    return (
      <>
        <AuthHeading title="Tautan tidak valid">Tautan reset sudah kedaluwarsa atau pernah dipakai.</AuthHeading>
        <Link href="/forgot-password" className="btn-pill h-11 w-full">
          Minta tautan baru
        </Link>
      </>
    );
  }

  return (
    <>
      <AuthHeading title="Atur ulang kata sandi">Buat kata sandi baru untuk akunmu.</AuthHeading>
      <ResetForm token={token} />
    </>
  );
}
