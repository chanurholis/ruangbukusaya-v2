import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { parseReview } from "@/lib/reviews";
import { isValid } from "@/lib/validation";

/** Ubah ulasan milik sendiri. Slug & tanggal terbit tetap, agar tautan lama tidak putus. */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!db) {
    return NextResponse.json({ success: false, message: "Database belum dikonfigurasi." }, { status: 503 });
  }
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Silakan masuk terlebih dahulu." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const { input, errors } = parseReview(await request.json());
    if (!isValid(errors)) {
      return NextResponse.json(
        { success: false, message: "Periksa kembali isian yang ditandai.", errors },
        { status: 400 }
      );
    }

    const { rows } = await db.query<{ slug: string }>(
      `update reviews
          set title = $1, excerpt = $2, content = $3, book_title = $4, book_author = $5, category = $6
        where id = $7 and user_id = $8
        returning slug`,
      [input.title, input.excerpt, input.content, input.book_title || null, input.book_author || null, input.category || "Ulasan", id, user.id]
    );
    if (!rows[0]) {
      return NextResponse.json({ success: false, message: "Ulasan tidak ditemukan." }, { status: 404 });
    }

    const { slug } = rows[0];
    revalidatePath("/");
    revalidatePath("/reviews");
    revalidatePath(`/reviews/${slug}`);

    return NextResponse.json({ success: true, message: "Perubahan disimpan.", slug });
  } catch (err) {
    console.error("API error:", err);
    return NextResponse.json({ success: false, message: "Gagal menyimpan perubahan." }, { status: 500 });
  }
}
