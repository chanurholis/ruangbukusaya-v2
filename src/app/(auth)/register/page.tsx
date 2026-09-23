import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth-forms";
import { getUser, googleEnabled } from "@/lib/auth";
import { AuthHeading } from "../heading";

export const metadata: Metadata = { title: "Daftar" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getUser()) redirect("/account");
  const { next } = await searchParams;

  return (
    <>
      <AuthHeading title="Buat akun">Gabung dan bagikan ulasan buku favoritmu.</AuthHeading>
      <RegisterForm google={googleEnabled} />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-semibold text-primary hover:underline">
          Masuk
        </Link>
      </p>
    </>
  );
}
