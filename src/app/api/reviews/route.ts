import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { parseReview, REVIEWS_PER_HOUR, slugify } from "@/lib/reviews";
import { revalidateReviews } from "@/lib/revalidate";
import { isValid } from "@/lib/validation";
import { jakartaNow } from "@/lib/utils";
import { deleteDraftOf } from "@/lib/drafts";
import { canonicalCoverImage } from "@/lib/cover-index";

export async function POST(request: NextRequest) {
  if (!db) {
    return NextResponse.json(
      { success: false, message: "Database belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const user = await getUser();
  if (!user) {
    return NextResponse.json(
      { success: false, message: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const { input, rating, errors } = parseReview(await request.json());
    if (!isValid(errors)) {
      return NextResponse.json(
        { success: false, message: "Periksa kembali isian yang ditandai.", errors },
        { status: 400 }
      );
    }

    const { rows: recent } = await db.query<{ n: number }>(
      "select count(*)::int as n from reviews where user_id = $1 and created_at > now() - interval '1 hour'",
      [user.id]
    );
    if (recent[0].n >= REVIEWS_PER_HOUR) {
      return NextResponse.json(
        { success: false, message: `Maksimal ${REVIEWS_PER_HOUR} ulasan per jam. Coba lagi nanti, drafmu tetap tersimpan.` },
        { status: 429 }
      );
    }

    const base = slugify(input.title).replace(/^page$/, "page-ulasan"); // /reviews/page/* milik paginasi arsip
    const values = [
      input.title,
      jakartaNow(),
      input.excerpt,
      input.content,
      user.name,
      user.id,
      input.book_title || null,
      input.book_author || null,
      input.category || "Ulasan",
      rating,
      await canonicalCoverImage(input.cover_image, input.book_title),
    ];

    // Slug bentrok dengan ulasan lain → tambah sufiks acak, sekali coba ulang
    let slug = "";
    for (const candidate of [base, `${base}-${Date.now().toString(36)}`]) {
      const { rowCount } = await db.query(
        `insert into reviews (slug, title, date, excerpt, content, author, user_id, book_title, book_author, category, rating, cover_image)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         on conflict (slug) do nothing`,
        [candidate, ...values]
      );
      if (rowCount) {
        slug = candidate;
        break;
      }
    }

    if (!slug) throw new Error(`slug bentrok: ${base}`);

    await deleteDraftOf(user.id); // draf sudah terbit
    revalidateReviews(slug);

    return NextResponse.json(
      { success: true, message: "Ulasan berhasil diterbitkan!", slug },
      { status: 201 }
    );
  } catch (err) {
    console.error("API error:", err);
    return NextResponse.json(
      { success: false, message: "Gagal menyimpan ulasan." },
      { status: 500 }
    );
  }
}
