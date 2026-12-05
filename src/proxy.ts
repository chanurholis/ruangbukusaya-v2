import { NextResponse, type NextRequest } from "next/server";
import { archivePath, categoryPath } from "@/lib/urls";

// Alihkan URL arsip lama (/reviews?q=, ?category=, ?page=) ke alamat barunya. Matcher di bawah membatasi
// proxy hanya pada /reviews yang membawa parameter itu, jadi /reviews biasa tetap disajikan dari cache.
export function proxy(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = sp.get("q")?.trim();
  const category = sp.get("category")?.trim();
  const page = Math.max(1, Math.floor(Number(sp.get("page"))) || 1);

  let target: string;
  if (q) {
    const p = new URLSearchParams({ q });
    if (category) p.set("category", category);
    if (page > 1) p.set("page", String(page));
    target = `/search?${p}`;
  } else if (category) target = categoryPath(category, page);
  else target = archivePath(page);

  return NextResponse.redirect(new URL(target, req.url), 308);
}

export const config = {
  matcher: [
    { source: "/reviews", has: [{ type: "query", key: "q" }] },
    { source: "/reviews", has: [{ type: "query", key: "category" }] },
    { source: "/reviews", has: [{ type: "query", key: "page" }] },
  ],
};
