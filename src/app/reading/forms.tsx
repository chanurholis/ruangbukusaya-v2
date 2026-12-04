"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookCheck, Check, Pencil, RotateCcw, SquarePen, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldError } from "@/components/field-error";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { SearchSelect } from "@/components/search-select";
import { BookCover, coverClasses } from "@/components/reading";
import { useForm } from "@/hooks/use-form";
import { COVERS, validateBook, validateLog, type BookInput, type LogInput } from "@/lib/validation";
import type { Reading } from "@/lib/reading";
import { cn } from "@/lib/utils";
import { addBook, addLog, deleteBook, deleteLog, finishBook, reopenBook, updateBook, type ActionResult } from "./actions";

/** Jalankan server action + tampilkan toast (dengan tombol "Tulis ulasan" bila buku baru selesai). */
function useRun() {
  const router = useRouter();
  const [pending, start] = useTransition();
  function run<K extends string>(fn: () => Promise<ActionResult<K>>, onOk?: () => void, onErrors?: (r: ActionResult<K>) => void) {
    start(async () => {
      const r = await fn();
      if (r.ok) {
        const review = r.review;
        toast.success(r.message, review ? { action: { label: "Tulis ulasan", onClick: () => router.push(review) }, duration: 8000 } : undefined);
        onOk?.();
      } else {
        toast.error(r.message ?? "Periksa kembali isian yang ditandai.");
        onErrors?.(r);
      }
    });
  }
  return { pending, run };
}

function Label({ htmlFor, children, optional }: { htmlFor: string; children: React.ReactNode; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="text-[13px] font-semibold text-foreground/80">
      {children}
      {optional && <span className="font-normal text-muted-foreground"> (opsional)</span>}
    </label>
  );
}

type BookOption = Pick<Reading, "id" | "title" | "total_pages" | "last_page">;

export function LogForm({ books, today, defaultBookId }: { books: BookOption[]; today: string; defaultBookId?: string }) {
  const { pending, run } = useRun();
  const initial = { reading_id: defaultBookId ?? books[0]?.id ?? "", date: today, page: "", note: "" };
  const form = useForm<LogInput>(initial, (v) =>
    validateLog(v, today, books.find((b) => b.id === v.reading_id)?.total_pages)
  );
  const book = books.find((b) => b.id === form.values.reading_id);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.check()) return;
    run(
      () => addLog(form.values),
      () => form.reset({ ...form.values, page: "", note: "" }),
      (r) => !r.ok && r.errors && form.setErrors(r.errors)
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
        <div>
          <Label htmlFor="reading_id">Buku</Label>
          <SearchSelect
            id="reading_id"
            options={books.map((b) => ({ value: b.id, label: b.title }))}
            value={form.values.reading_id}
            onChange={(v) => form.set("reading_id", v)}
            placeholder="Cari buku…"
            aria-invalid={form.errors.reading_id ? true : undefined}
            aria-describedby={form.errors.reading_id ? "reading_id-error" : undefined}
            className="mt-1"
          />
          <FieldError name="reading_id" message={form.errors.reading_id} />
        </div>
        <div>
          <Label htmlFor="date">Tanggal</Label>
          <Input {...form.field("date")} type="date" max={today} className="mt-1 bg-background" />
          <FieldError name="date" message={form.errors.date} />
        </div>
      </div>
      <div>
        <Label htmlFor="page" optional>
          Sampai halaman
        </Label>
        <Input
          {...form.field("page")}
          inputMode="numeric"
          placeholder={
            book?.last_page
              ? `Terakhir hlm ${book.last_page}${book.total_pages ? ` dari ${book.total_pages}` : ""}`
              : book?.total_pages
                ? `1–${book.total_pages}`
                : "mis. 120"
          }
          className="mt-1 bg-background"
        />
        <FieldError name="page" message={form.errors.page} />
      </div>
      <div>
        <Label htmlFor="note" optional>
          Catatan
        </Label>
        <Textarea
          {...form.field("note")}
          rows={3}
          placeholder="Kutipan favorit, pikiran, atau perasaanmu setelah membaca…"
          className="mt-1 bg-background font-serif text-[15px] leading-relaxed"
        />
        <div className="flex gap-4">
          <FieldError name="note" message={form.errors.note} />
          <span className="mt-1.5 ml-auto text-xs tabular-nums text-muted-foreground">{form.values.note.length}/2000</span>
        </div>
      </div>
      <button type="submit" disabled={pending} className="btn-pill w-full sm:w-auto">
        {pending ? "Menyimpan…" : "Simpan catatan"}
      </button>
    </form>
  );
}

/** Pilihan warna sampul: radio asli (aksesibel) bergaya swatch. */
function CoverPicker({ title, value, onChange }: { title: string; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset>
      <legend className="text-[13px] font-semibold text-foreground/80">Warna sampul</legend>
      <div className="mt-2 flex items-center gap-4">
        <BookCover title={title || "Judul buku"} color={value || null} className="w-12" />
        <div className="flex flex-wrap gap-2">
          {COVERS.map((c) => (
            <label key={c} className="relative cursor-pointer" title={c}>
              <input
                type="radio"
                name="cover"
                value={c}
                checked={value === c}
                onChange={() => onChange(c)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-full bg-gradient-to-br ring-offset-2 ring-offset-background transition peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-primary",
                  coverClasses[c]
                )}
              >
                {value === c && <Check className="size-4 text-white" aria-hidden />}
              </span>
              <span className="sr-only">{c}</span>
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
}

/** Tambah buku baru, atau ubah buku bila `book` diberikan. */
export function BookForm({ today, book, onDone }: { today: string; book?: Reading; onDone?: () => void }) {
  const { pending, run } = useRun();
  const form = useForm<BookInput>(
    book
      ? {
          title: book.title,
          author: book.author ?? "",
          total_pages: book.total_pages ? String(book.total_pages) : "",
          started_on: book.started_on,
          cover: book.cover ?? "",
        }
      : { title: "", author: "", total_pages: "", started_on: today, cover: "" },
    (v) => validateBook(v, today),
    book ? `edit-${book.id}-` : ""
  );
  const idp = book ? `edit-${book.id}-` : "";

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.check()) return;
    const details = e.currentTarget.closest("details");
    run(
      () => (book ? updateBook(book.id, form.values) : addBook(form.values)),
      () => {
        if (!book) form.reset();
        details?.removeAttribute("open");
        onDone?.();
      },
      (r) => !r.ok && r.errors && form.setErrors(r.errors)
    );
  }

  const f = form.field;

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Label htmlFor={idp + "title"}>Judul buku</Label>
        <Input {...f("title")} placeholder="mis. Laut Bercerita" className="mt-1" />
        <FieldError name={idp + "title"} message={form.errors.title} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={idp + "author"} optional>
          Penulis
        </Label>
        <Input {...f("author")} placeholder="mis. Leila S. Chudori" className="mt-1" />
        <FieldError name={idp + "author"} message={form.errors.author} />
      </div>
      <div>
        <Label htmlFor={idp + "total_pages"} optional>
          Jumlah halaman
        </Label>
        <Input {...f("total_pages")} inputMode="numeric" placeholder="mis. 379" className="mt-1" />
        <FieldError name={idp + "total_pages"} message={form.errors.total_pages} />
      </div>
      <div>
        <Label htmlFor={idp + "started_on"}>Mulai membaca</Label>
        <Input {...f("started_on")} type="date" max={today} className="mt-1" />
        <FieldError name={idp + "started_on"} message={form.errors.started_on} />
      </div>
      <div className="sm:col-span-2">
        <CoverPicker title={form.values.title} value={form.values.cover} onChange={(v) => form.set("cover", v)} />
      </div>
      <button type="submit" disabled={pending} className="btn-pill sm:col-span-2 sm:justify-self-start">
        {pending ? "Menyimpan…" : book ? "Simpan perubahan" : "Tambah ke rak"}
      </button>
    </form>
  );
}

const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-[13px] font-semibold transition-colors hover:bg-muted disabled:opacity-50";

export function BookActions({ book, today }: { book: Reading; today: string }) {
  const { pending, run } = useRun();
  const [editing, setEditing] = useState(false);
  const { id, title, status } = book;
  return (
    <>
      {status === "reading" ? (
        <>
          <a href={`?buku=${id}#catat`} className={cn(chip, "border-primary/30 bg-secondary text-primary hover:bg-secondary/70")}>
            Catat bacaan
          </a>
          <button type="button" disabled={pending} onClick={() => run(() => finishBook(id))} className={chip}>
            <BookCheck className="size-3.5" aria-hidden />
            Selesai
          </button>
        </>
      ) : (
        <>
          {/* Alur jurnal → ulasan: data buku langsung terisi di editor */}
          <Link
            href={`/editor?${new URLSearchParams({ judul: title, ...(book.author && { penulis: book.author }) })}`}
            className={cn(chip, "border-primary/30 bg-secondary text-primary hover:bg-secondary/70")}
          >
            <SquarePen className="size-3.5" aria-hidden />
            Tulis ulasan
          </Link>
          <button type="button" disabled={pending} onClick={() => run(() => reopenBook(id))} className={chip}>
            <RotateCcw className="size-3.5" aria-hidden />
            Baca lagi
          </button>
        </>
      )}
      <button type="button" aria-label={`Edit ${title}`} onClick={() => setEditing(true)} className={cn(chip, "px-2.5")}>
        <Pencil className="size-3.5" aria-hidden />
      </button>
      <ConfirmDialog
        title="Hapus buku?"
        description={<>“{title}” beserta semua catatan bacaannya akan dihapus permanen.</>}
        confirmLabel="Hapus buku"
        onConfirm={() => run(() => deleteBook(id))}
        trigger={
          <button type="button" disabled={pending} aria-label={`Hapus ${title}`} className={cn(chip, "px-2.5 text-muted-foreground hover:text-destructive")}>
            <Trash2 className="size-3.5" aria-hidden />
          </button>
        }
      />

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto p-5 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold">Edit buku</DialogTitle>
            <DialogDescription>Ubah judul, penulis, jumlah halaman, atau warna sampul.</DialogDescription>
          </DialogHeader>
          <BookForm today={today} book={book} onDone={() => setEditing(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

export function DeleteLogButton({ id }: { id: string }) {
  const { pending, run } = useRun();
  return (
    <ConfirmDialog
      title="Hapus catatan?"
      description="Catatan sesi membaca ini akan dihapus permanen."
      confirmLabel="Hapus catatan"
      onConfirm={() => run(() => deleteLog(id))}
      trigger={
        <button
          type="button"
          disabled={pending}
          aria-label="Hapus catatan"
          className="rounded-full p-1.5 text-muted-foreground opacity-60 transition hover:bg-muted hover:text-destructive hover:opacity-100"
        >
          <Trash2 className="size-3.5" aria-hidden />
        </button>
      }
    />
  );
}
