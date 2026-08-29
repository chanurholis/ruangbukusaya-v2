import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  if (!supabase) {
    return NextResponse.json(
      { success: false, message: "Supabase belum dikonfigurasi." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();

    if (!body.title || !body.slug || !body.content?.replace(/<[^>]*>/g, "").trim()) {
      return NextResponse.json(
        { success: false, message: "Judul, slug, dan konten wajib diisi." },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("reviews").insert({
      slug: body.slug,
      title: body.title,
      date: body.date,
      excerpt: body.excerpt,
      content: body.content,
      author: body.author || "CN",
      book_title: body.book_title || null,
      book_author: body.book_author || null,
      rating: body.rating || null,
      category: body.category || null,
    });

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Ulasan berhasil diterbitkan!" },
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
