import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { parseReview } from "@/lib/reviews";
import { canonicalCoverImage } from "@/lib/cover-index";
import { revalidateReviews } from "@/lib/revalidate";
import { isValid } from "@/lib/validation";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Sesi + database + id yang valid; selain itu respons error siap kirim. */
async function authorize(params: Promise<{ id: string }>) {
  if (!db) {
    return { error: NextResponse.json({ success: false, message: "Database belum dikonfigurasi." }, { status: 503 }) };
  }
  const user = await getUser();
  if (!user) {
    return { error: NextResponse.json({ success: false, message: "Silakan masuk terlebih dahulu." }, { status: 401 }) };
  }
  const { id } = await params;
  if (!UUID.test(id)) {
    return { error: NextResponse.json({ success: false, message: "Ulasan tidak ditemukan." }, { status: 404 }) };
  }
  return { db, user, id };
}

/** Ubah ulasan milik sendiri. Slug & tanggal terbit tetap, agar tautan lama tidak putus. */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorize(params);
  if (auth.error) return auth.error;
  const { db, user, id } = auth;

  try {
    const { input, rating, errors } = parseReview(await request.json());
    if (!isValid(errors)) {
      return NextResponse.json(
        { success: false, message: "Periksa kembali isian yang ditandai.", errors },
        { status: 400 }
      );
    }

    const { rows } = await db.query<{ slug: string }>(
      `update reviews
          set title = $1, excerpt = $2, content = $3, book_title = $4, book_author = $5, category = $6, rating = $7,
              cover_image = $10, updated_at = now()
        where id = $8 and user_id = $9
        returning slug`,
      [
        input.title,
        input.excerpt,
        input.content,
        input.book_title || null,
        input.book_author || null,
        input.category || "Ulasan",
        rating,
        id,
        user.id,
        await canonicalCoverImage(input.cover_image, input.book_title),
      ]
    );
    if (!rows[0]) {
      return NextResponse.json({ success: false, message: "Ulasan tidak ditemukan." }, { status: 404 });
    }

    const { slug } = rows[0];
    revalidateReviews(slug);

    return NextResponse.json({ success: true, message: "Perubahan disimpan.", slug });
  } catch (err) {
    console.error("API error:", err);
    return NextResponse.json({ success: false, message: "Gagal menyimpan perubahan." }, { status: 500 });
  }
}

/** Hapus ulasan milik sendiri. */
export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorize(params);
  if (auth.error) return auth.error;
  const { db, user, id } = auth;

  try {
    const { rows } = await db.query<{ slug: string }>(
      "delete from reviews where id = $1 and user_id = $2 returning slug",
      [id, user.id]
    );
    if (!rows[0]) {
      return NextResponse.json({ success: false, message: "Ulasan tidak ditemukan." }, { status: 404 });
    }
    revalidateReviews(rows[0].slug);
    return NextResponse.json({ success: true, message: "Ulasan dihapus." });
  } catch (err) {
    console.error("API error:", err);
    return NextResponse.json({ success: false, message: "Gagal menghapus ulasan." }, { status: 500 });
  }
}
