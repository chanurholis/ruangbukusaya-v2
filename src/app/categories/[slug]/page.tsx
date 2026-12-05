import type { Metadata } from "next";
import { categoryArchive, categoryMetadata } from "./shared";

export const revalidate = 60;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return categoryMetadata((await params).slug, "1");
}

export default async function CategoryPage({ params }: Props) {
  return categoryArchive((await params).slug, "1");
}
