import { permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { categoryArchive, categoryMetadata } from "../../shared";

export const revalidate = 60;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string; page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params;
  return categoryMetadata(slug, page);
}

export default async function CategoryPageN({ params }: Props) {
  const { slug, page } = await params;
  if (page === "1") permanentRedirect(`/categories/${encodeURIComponent(slug)}`);
  return categoryArchive(slug, page);
}
