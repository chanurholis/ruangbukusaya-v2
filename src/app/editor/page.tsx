"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function EditorPage() {
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("CN");
  const [category, setCategory] = useState("Sastra");
  const [bookTitle, setBookTitle] = useState("");
  const [bookAuthor, setBookAuthor] = useState("");
  const [rating, setRating] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!title || !excerpt || !content.trim()) {
      setError("Judul, Ringkasan, dan Konten wajib diisi.");
      setLoading(false);
      return;
    }

    const slug = title
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          title,
          excerpt,
          content: `<p>${content.split("\n\n").join("</p><p>")}</p>`,
          author: author || "CN",
          category: category || "Ulasan",
          book_title: bookTitle || null,
          book_author: bookAuthor || null,
          rating: rating ? parseInt(rating) : null,
          date: new Date().toISOString().replace("T", " ").slice(0, 16),
        }),
      });

      const result = await res.json();
      setLoading(false);

      if (res.ok) {
        setSuccess(result.message || "Ulasan berhasil diterbitkan!");
        setTitle("");
        setExcerpt("");
        setContent("");
        setBookTitle("");
        setBookAuthor("");
        setRating("");
      } else {
        setError(result.message || "Gagal menyimpan ulasan.");
      }
    } catch {
      setLoading(false);
      setError("Gagal terhubung ke server.");
    }
  }

  const bare = "h-auto rounded-none border-0 px-0 focus-visible:ring-0";
  const fields = [
    { id: "author", label: "Penulis", value: author, set: setAuthor, placeholder: "Nama Anda" },
    { id: "category", label: "Kategori", value: category, set: setCategory, placeholder: "Sastra, Fiksi…" },
    { id: "bookTitle", label: "Judul buku", value: bookTitle, set: setBookTitle, placeholder: "Judul buku yang diulas" },
    { id: "bookAuthor", label: "Penulis buku", value: bookAuthor, set: setBookAuthor, placeholder: "Nama penulis buku" },
  ];

  return (
    <div className="mx-auto max-w-2xl px-4">
      <div className="flex items-center justify-between pt-4">
        <Link href="/" className="btn-circle" aria-label="Kembali ke beranda">
          <ChevronLeft className="size-6" aria-hidden />
        </Link>
        <button type="submit" form="editor-form" disabled={loading} className="btn-pill">
          {loading ? "Menyimpan…" : "Terbitkan"}
        </button>
      </div>

      <form id="editor-form" onSubmit={handleSubmit} className="pt-8">
        <p className="kicker">Tulis ulasan</p>
        <label htmlFor="title" className="sr-only">Judul ulasan</label>
        <Textarea
          id="title"
          rows={1}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Judul ulasan"
          className={`${bare} mt-2 min-h-0 resize-none text-[30px] font-extrabold leading-[1.15] tracking-tight`}
        />
        <label htmlFor="excerpt" className="sr-only">Ringkasan</label>
        <Textarea
          id="excerpt"
          rows={1}
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Ringkasan singkat ulasan…"
          className={`${bare} mt-3 min-h-0 resize-none text-lg leading-relaxed text-muted-foreground`}
        />

        <div className="mt-6 grid gap-x-4 gap-y-3 border-y border-border py-5 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.id}>
              <label htmlFor={f.id} className="kicker">{f.label}</label>
              <Input
                id={f.id}
                value={f.value}
                onChange={(e) => f.set(e.target.value)}
                placeholder={f.placeholder}
                className="mt-1"
              />
            </div>
          ))}
          <div>
            <label htmlFor="rating" className="kicker">Rating (1–5)</label>
            <Input
              id="rating"
              type="number"
              inputMode="numeric"
              min={1}
              max={5}
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              placeholder="5"
              className="mt-1"
            />
          </div>
        </div>

        <label htmlFor="content" className="sr-only">Isi ulasan</label>
        <Textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Tulis ulasan di sini… (pisahkan paragraf dengan baris kosong)"
          className={`${bare} mt-6 min-h-[50vh] font-serif text-lg leading-relaxed`}
        />
        {/* ponytail: plain textarea, add rich text editor (tiptap/quill) when needed */}

        <div aria-live="polite" className="mt-4 text-sm font-semibold">
          {error && <p className="text-destructive">{error}</p>}
          {success && <p className="text-primary">{success}</p>}
        </div>
      </form>
    </div>
  );
}
