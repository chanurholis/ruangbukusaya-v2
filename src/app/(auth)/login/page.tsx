import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";
import { getUser, googleEnabled } from "@/lib/auth";
import { AuthHeading } from "../heading";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getUser()) redirect("/account");
  const { next } = await searchParams;

  return (
    <>
      <AuthHeading title="Masuk">Masuk untuk menulis dan menerbitkan ulasan buku.</AuthHeading>
      <LoginForm google={googleEnabled} />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="font-semibold text-primary hover:underline">
          Daftar
        </Link>
      </p>
    </>
  );
}
