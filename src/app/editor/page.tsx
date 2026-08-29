"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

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

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-6">
        <h1 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
          Tulis Ulasan
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Buat artikel ulasan buku baru.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="glass space-y-5 rounded-2xl p-5 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="title" className="block text-xs font-semibold text-foreground">
              Judul Ulasan
            </label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul ulasan..."
              className="mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="author" className="block text-xs font-semibold text-foreground">
              Penulis
            </label>
            <Input
              id="author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Nama anda"
              className="mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="category" className="block text-xs font-semibold text-foreground">
              Kategori
            </label>
            <Input
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Sastra, Fiksi..."
              className="mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="bookTitle" className="block text-xs font-semibold text-foreground">
              Judul Buku
            </label>
            <Input
              id="bookTitle"
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              placeholder="Judul buku yang diulas"
              className="mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="bookAuthor" className="block text-xs font-semibold text-foreground">
              Penulis Buku
            </label>
            <Input
              id="bookAuthor"
              value={bookAuthor}
              onChange={(e) => setBookAuthor(e.target.value)}
              placeholder="Nama penulis buku"
              className="mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="rating" className="block text-xs font-semibold text-foreground">
              Rating (1-5)
            </label>
            <Input
              id="rating"
              type="number"
              min={1}
              max={5}
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              placeholder="5"
              className="mt-1.5"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="excerpt" className="block text-xs font-semibold text-foreground">
              Ringkasan (Excerpt)
            </label>
            <Input
              id="excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan singkat ulasan..."
              className="mt-1.5"
            />
          </div>
        </div>

        <div>
          <label htmlFor="content" className="mb-1.5 block text-xs font-semibold text-foreground">
            Isi Naskah
          </label>
          <Textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tulis ulasan di sini... (pisahkan paragraf dengan baris kosong)"
            className="min-h-[280px]"
          />
          {/* ponytail: plain textarea, add rich text editor (tiptap/quill) when needed */}
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div>
            {error && <p className="text-xs font-semibold text-destructive">{error}</p>}
            {success && <p className="text-xs font-semibold text-emerald-400">{success}</p>}
          </div>
          <Button type="submit" disabled={loading} size="sm" className="btn-shine shadow-lg shadow-primary/20">
            {loading ? "Menyimpan..." : "Terbitkan"}
          </Button>
        </div>
      </form>
    </div>
  );
}
