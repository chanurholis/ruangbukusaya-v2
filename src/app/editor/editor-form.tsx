"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Star } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RichEditor } from "@/components/rich-editor";
import { FieldError } from "@/components/field-error";
import { SuggestInput } from "@/components/search-select";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DeleteReviewButton } from "@/components/delete-review-button";
import { useForm } from "@/hooks/use-form";
import { validateReview, type ReviewInput } from "@/lib/validation";
import { cn } from "@/lib/utils";
import type { Review } from "@/types/review";

const LEGACY_DRAFT_KEY = "rbs:draft"; // dulu satu kunci untuk semua akun di perangkat
const empty: ReviewInput = { title: "", excerpt: "", category: "", book_title: "", book_author: "", content: "", rating: "" };

/** Tulis ulasan baru, atau ubah ulasan milik sendiri bila `review` diberikan. `prefill` dari jurnal bacaan (?judul=&penulis=). */
export function EditorForm({
  userId,
  authorName,
  categories,
  review,
  prefill,
}: {
  userId: string;
  authorName: string;
  categories: string[];
  review?: Review;
  prefill?: { book_title: string; book_author: string };
}) {
  const draftKey = `rbs:draft:${userId}`;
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
          rating: review.rating ? String(review.rating) : "",
        }
      : empty,
    validateReview
  );
  const [ready, setReady] = useState(editing);
  const [loading, setLoading] = useState(false);
  const [editorKey, setEditorKey] = useState(0);
  const excerptRef = useRef<HTMLTextAreaElement>(null);
  const { values, errors, setValues } = form;

  // Draf ulasan baru tersimpan otomatis di browser (per akun), agar tulisan tidak hilang saat tab tertutup
  useEffect(() => {
    if (editing) return;
    try {
      const legacy = localStorage.getItem(LEGACY_DRAFT_KEY);
      if (legacy && !localStorage.getItem(draftKey)) localStorage.setItem(draftKey, legacy);
      localStorage.removeItem(LEGACY_DRAFT_KEY);
      const saved: Partial<ReviewInput> = JSON.parse(localStorage.getItem(draftKey) ?? "{}");
      const hasDraft = !!(saved.title?.trim() || saved.content?.trim());
      if (prefill && hasDraft && saved.book_title !== prefill.book_title) {
        // Jangan timpa draf yang sedang ditulis untuk buku lain
        toast.info("Draf sebelumnya dipulihkan. Buang draf untuk mulai mengulas buku ini.");
        setValues({ ...empty, ...saved });
      } else {
        setValues({ ...empty, ...saved, ...prefill });
      }
    } catch {}
    setReady(true);
  }, [editing, setValues, draftKey]); // eslint-disable-line react-hooks/exhaustive-deps -- prefill hanya dipakai sekali saat mount
  useEffect(() => {
    if (!ready || editing) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify(values));
    } catch {}
  }, [values, ready, editing, draftKey]);

  function discardDraft() {
    try {
      localStorage.removeItem(draftKey);
    } catch {}
    form.reset({ ...empty, ...prefill });
    setEditorKey((k) => k + 1); // Tiptap tidak membaca ulang `content`, jadi pasang ulang editornya
    toast.success("Draf dibuang.");
  }
  const rating = Number(values.rating) || 0;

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
          localStorage.removeItem(draftKey);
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

            <fieldset className="grid gap-3 rounded-2xl bg-muted/60 p-4 sm:grid-cols-2 lg:grid-cols-1">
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

              <div>
                <span id="rating-label" className="text-[13px] font-medium text-muted-foreground">
                  Rating <span className="font-normal">(opsional)</span>
                </span>
                <div role="radiogroup" aria-labelledby="rating-label" aria-describedby={errors.rating ? "rating-error" : undefined} className="mt-1 flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      id={n === 1 ? "rating" : undefined}
                      aria-checked={rating === n}
                      aria-label={`${n} bintang`}
                      onClick={() => form.set("rating", rating === n ? "" : String(n))}
                      className="rounded-md p-1 transition-transform hover:scale-110"
                    >
                      <Star className={cn("size-6", n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")} aria-hidden />
                    </button>
                  ))}
                  <span className="ml-2 text-xs tabular-nums text-muted-foreground">{rating ? `${rating}/5` : "Belum dinilai"}</span>
                </div>
                <FieldError name="rating" message={errors.rating} />
              </div>
            </fieldset>

            {review?.id ? (
              <DeleteReviewButton id={review.id} title={review.title} redirectTo="/account/reviews" label="Hapus ulasan" className="w-full justify-center" />
            ) : (
              ready &&
              (values.title || values.content) && (
                <ConfirmDialog
                  title="Buang draf?"
                  description="Judul, ringkasan dan isi yang belum diterbitkan akan dihapus dari perangkat ini."
                  confirmLabel="Buang draf"
                  onConfirm={discardDraft}
                  trigger={
                    <button type="button" className="h-9 w-full rounded-full text-[13px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-destructive">
                      Buang draf
                    </button>
                  }
                />
              )
            )}
          </div>
        </aside>

        <div className="mt-4 md:mt-6 lg:col-start-1 lg:row-start-2 lg:mt-8">
          {ready && (
            <RichEditor
              key={editorKey}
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
