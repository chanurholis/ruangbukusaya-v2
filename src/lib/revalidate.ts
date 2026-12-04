import { revalidatePath } from "next/cache";

/** Segarkan halaman ISR yang memuat ulasan setelah ulasan dibuat, diubah atau dihapus. */
export function revalidateReviews(...slugs: string[]) {
  revalidatePath("/");
  revalidatePath("/reviews");
  revalidatePath("/author/[username]", "page");
  revalidatePath("/sitemap.xml");
  revalidatePath("/feed.xml");
  for (const slug of slugs) revalidatePath(`/reviews/${slug}`);
}
