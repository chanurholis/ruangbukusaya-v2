import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { parseReview, slugify } from "@/lib/reviews";
import { isValid } from "@/lib/validation";
import { jakartaNow } from "@/lib/utils";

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
    const { input, errors } = parseReview(await request.json());
    if (!isValid(errors)) {
      return NextResponse.json(
        { success: false, message: "Periksa kembali isian yang ditandai.", errors },
        { status: 400 }
      );
    }

    const base = slugify(input.title);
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
    ];

    // Slug bentrok dengan ulasan lain → tambah sufiks acak, sekali coba ulang
    let slug = "";
    for (const candidate of [base, `${base}-${Date.now().toString(36)}`]) {
      const { rowCount } = await db.query(
        `insert into reviews (slug, title, date, excerpt, content, author, user_id, book_title, book_author, category)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         on conflict (slug) do nothing`,
        [candidate, ...values]
      );
      if (rowCount) {
        slug = candidate;
        break;
      }
    }

    if (!slug) throw new Error(`slug bentrok: ${base}`);

    revalidatePath("/");
    revalidatePath("/reviews");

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
