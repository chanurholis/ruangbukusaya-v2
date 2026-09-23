"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RichEditor } from "@/components/rich-editor";
import { FieldError } from "@/components/field-error";
import { SuggestInput } from "@/components/search-select";
import { useForm } from "@/hooks/use-form";
import { validateReview, type ReviewInput } from "@/lib/validation";
import type { Review } from "@/types/review";

const DRAFT_KEY = "rbs:draft";
const empty: ReviewInput = { title: "", excerpt: "", category: "", book_title: "", book_author: "", content: "" };

/** Tulis ulasan baru, atau ubah ulasan milik sendiri bila `review` diberikan. */
export function EditorForm({
  authorName,
  categories,
  review,
}: {
  authorName: string;
  categories: string[];
  review?: Review;
}) {
  const router = useRouter();
  const editing = !!review;
  const form = useForm<ReviewInput>(
    review
      ? {
          title: review.title,
          excerpt: review.excerpt,
          content: review.content,
          category: review.category ?? "",
          book_title: review.book_title ?? "",
          book_author: review.book_author ?? "",
        }
      : empty,
    validateReview
  );
  const [ready, setReady] = useState(editing);
  const [loading, setLoading] = useState(false);
  const excerptRef = useRef<HTMLTextAreaElement>(null);
  const { values, errors, setValues } = form;

  // Draf ulasan baru tersimpan otomatis di browser, agar tulisan tidak hilang saat tab tertutup
  useEffect(() => {
    if (editing) return;
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) setValues({ ...empty, ...JSON.parse(saved) });
    } catch {}
    setReady(true);
  }, [editing, setValues]);
  useEffect(() => {
    if (!ready || editing) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(values));
    } catch {}
  }, [values, ready, editing]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.check()) {
      toast.error("Periksa kembali isian yang ditandai.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(editing ? `/api/reviews/${review.id}` : "/api/reviews", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await res.json();
      if (!res.ok) {
        if (result.errors) form.setErrors(result.errors);
        toast.error(result.message || "Gagal menyimpan ulasan.");
        setLoading(false);
        return;
      }
      if (!editing) {
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {}
      }
      toast.success(editing ? "Perubahan disimpan." : "Ulasan berhasil diterbitkan! 🎉");
      router.push(`/reviews/${result.slug}`);
      router.refresh();
    } catch {
      toast.error("Gagal terhubung ke server.");
      setLoading(false);
    }
  }

  const bare = "h-auto min-h-0 resize-none rounded-none border-0 px-0 py-0 shadow-none focus-visible:ring-0 aria-invalid:ring-0";
  const bookFields = [
    { key: "book_title", label: "Judul buku", placeholder: "mis. Bumi Manusia" },
    { key: "book_author", label: "Penulis buku", placeholder: "mis. Pramoedya Ananta Toer" },
    { key: "category", label: "Kategori", placeholder: "Cari atau ketik baru…" },
  ] as const;
  const submitLabel = loading ? "Menyimpan…" : editing ? "Simpan perubahan" : "Terbitkan";

  return (
    <div className="site-container">
      {/* Mobile & tablet: bar atas; desktop: tombol di sidebar */}
      <div className="flex items-center justify-between pt-4 md:pt-8 lg:hidden">
        <Link href={editing ? "/account/reviews" : "/"} className="btn-circle" aria-label="Kembali">
          <ChevronLeft className="size-6" aria-hidden />
        </Link>
        <button type="submit" form="editor-form" disabled={loading || !ready} className="btn-pill">
          {submitLabel}
        </button>
      </div>

      <form
        id="editor-form"
        noValidate
        onSubmit={handleSubmit}
        className="pt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-x-12 lg:pt-12"
      >
        <div className="lg:col-start-1 lg:row-start-1">
          <p className="kicker">
            {editing ? (
              "Mengedit ulasan"
            ) : (
              <>
                Menulis sebagai <span className="text-foreground/80">{authorName}</span>
              </>
            )}
          </p>
          <label htmlFor="title" className="sr-only">Judul ulasan</label>
          <Textarea
            {...form.field("title")}
            rows={1}
            onKeyDown={(e) => {
              // Judul satu baris: Enter pindah ke ringkasan
              if (e.key === "Enter") {
                e.preventDefault();
                excerptRef.current?.focus();
              }
            }}
            placeholder="Judul ulasan"
            className={`${bare} mt-3 text-2xl font-extrabold leading-tight tracking-tight md:text-4xl`}
          />
          <FieldError name="title" message={errors.title} />
          <label htmlFor="excerpt" className="sr-only">Ringkasan</label>
          <Textarea
            {...form.field("excerpt")}
            ref={excerptRef}
            rows={1}
            placeholder="Ringkasan singkat, tampil di daftar ulasan…"
            className={`${bare} mt-3 text-base leading-relaxed text-muted-foreground md:text-xl`}
          />
          <div className="flex items-start gap-4">
            <FieldError name="excerpt" message={errors.excerpt} />
            <span
              className={`mt-1.5 ml-auto shrink-0 text-xs tabular-nums ${
                values.excerpt.length > 300 ? "text-destructive" : "text-muted-foreground"
              }`}
            >
              {values.excerpt.length}/300
            </span>
          </div>
        </div>

        <aside className="mt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <div className="space-y-4 lg:sticky lg:top-24">
            <div className="hidden space-y-2 lg:block">
              <button type="submit" disabled={loading || !ready} className="btn-pill h-11 w-full">
                {submitLabel}
              </button>
              <p className="text-center text-xs text-muted-foreground">
                {editing ? "Tautan ulasan tidak berubah." : "Draf tersimpan otomatis di perangkat ini."}
              </p>
            </div>

            <fieldset className="grid gap-3 rounded-2xl bg-muted/60 p-4 sm:grid-cols-3 lg:grid-cols-1">
              <legend className="kicker float-left col-span-full mb-1 w-full">Buku yang diulas</legend>
              {bookFields.map((f) => (
                <div key={f.key}>
                  <label htmlFor={f.key} className="text-[13px] font-medium text-muted-foreground">
                    {f.label}
                  </label>
                  {f.key === "category" ? (
                    <div className="mt-1">
                      <SuggestInput
                        id="category"
                        suggestions={categories}
                        value={values.category}
                        onChange={(v) => form.set("category", v)}
                        placeholder={f.placeholder}
                        aria-invalid={errors.category ? true : undefined}
                        aria-describedby={errors.category ? "category-error" : undefined}
                        className="bg-background"
                      />
                    </div>
                  ) : (
                    <Input {...form.field(f.key)} placeholder={f.placeholder} autoComplete="off" className="mt-1 bg-background" />
                  )}
                  <FieldError name={f.key} message={errors[f.key]} />
                </div>
              ))}
            </fieldset>
          </div>
        </aside>

        <div className="mt-4 md:mt-6 lg:col-start-1 lg:row-start-2 lg:mt-8">
          {ready && (
            <RichEditor
              content={values.content}
              onChange={(html) => form.set("content", html)}
              invalid={!!errors.content}
              placeholder="Mulai tulis ulasanmu… (tips: ketik ## untuk subjudul, - untuk daftar, > untuk kutipan)"
            />
          )}
          <FieldError name="content" message={errors.content} />
        </div>
      </form>
    </div>
  );
}
