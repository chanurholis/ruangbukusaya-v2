import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getUser } from "@/lib/auth";
import { getCategories } from "@/lib/reviews";
import { EditorForm } from "./editor-form";

export const metadata: Metadata = { title: "Tulis ulasan", robots: { index: false } };

export default async function EditorPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/editor");

  return <EditorForm authorName={user.name} categories={await getCategories()} />;
}
