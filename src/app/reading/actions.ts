"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { today } from "@/lib/reading";
import {
  isValid,
  toPositiveInt,
  validateBook,
  validateLog,
  type BookInput,
  type Errors,
  type LogInput,
} from "@/lib/validation";

export type ActionResult<K extends string = string> =
  | { ok: true; message: string; review?: string } // review: tautan editor terisi data buku, ditawarkan di toast
  | { ok: false; message?: string; errors?: Errors<K> };

/** /editor dengan judul & penulis buku terisi (alur jurnal → ulasan). */
const reviewLink = (title: string, author: string | null) =>
  `/editor?${new URLSearchParams({ judul: title, ...(author && { penulis: author }) })}`;

async function requireUser() {
  const user = await getUser();
  if (!user || !db) throw new Error("unauthorized");
  return { user, db };
}

function done(message: string, review?: string): ActionResult {
  revalidatePath("/reading");
  revalidatePath("/account");
  revalidatePath("/author/[username]", "page");
  revalidatePath("/");
  return { ok: true, message, review };
}

async function guard<K extends string>(fn: () => Promise<ActionResult<K>>): Promise<ActionResult<K>> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return { ok: false, message: "Sesi berakhir. Silakan masuk kembali." };
    }
    console.error("reading action:", err);
    return { ok: false, message: "Gagal menyimpan. Coba lagi." };
  }
}

export async function addBook(input: BookInput) {
  return guard<keyof BookInput>(async () => {
    const { user, db } = await requireUser();
    const errors = validateBook(input, today());
    if (!isValid(errors)) return { ok: false, errors };
    await db.query(
      "insert into readings (user_id, title, author, total_pages, started_on, cover) values ($1, $2, $3, $4, $5, $6)",
      [user.id, input.title.trim(), input.author.trim() || null, toPositiveInt(input.total_pages), input.started_on, input.cover || null]
    );
    return done(`“${input.title.trim()}” masuk rak bacaanmu.`);
  });
}

export async function updateBook(id: string, input: BookInput) {
  return guard<keyof BookInput>(async () => {
    const { user, db } = await requireUser();
    const errors = validateBook(input, today());
    if (!isValid(errors)) return { ok: false, errors };
    const { rowCount } = await db.query(
      `update readings set title = $1, author = $2, total_pages = $3, started_on = $4, cover = $5
        where id = $6 and user_id = $7`,
      [input.title.trim(), input.author.trim() || null, toPositiveInt(input.total_pages), input.started_on, input.cover || null, id, user.id]
    );
    return rowCount ? done("Buku diperbarui.") : { ok: false, message: "Buku tidak ditemukan." };
  });
}

export async function addLog(input: LogInput) {
  return guard<keyof LogInput>(async () => {
    const { user, db } = await requireUser();
    const { rows } = await db.query<{ title: string; author: string | null; total_pages: number | null; status: string }>(
      "select title, author, total_pages, status from readings where id = $1 and user_id = $2",
      [input.reading_id || null, user.id]
    );
    const book = rows[0];
    const errors = validateLog(input, today(), book?.total_pages);
    if (!book && input.reading_id) errors.reading_id = "Buku tidak ditemukan.";
    if (!isValid(errors)) return { ok: false, errors };

    const page = toPositiveInt(input.page);
    await db.query(
      "insert into reading_logs (reading_id, user_id, date, page, note) values ($1, $2, $3, $4, $5)",
      [input.reading_id, user.id, input.date, page, input.note.trim() || null]
    );

    // Sampai halaman terakhir → otomatis selesai
    if (book.total_pages && page === book.total_pages && book.status === "reading") {
      await db.query("update readings set status = 'finished', finished_on = $1 where id = $2", [input.date, input.reading_id]);
      return done(`Selamat! Kamu menamatkan “${book.title}” 🎉`, reviewLink(book.title, book.author));
    }
    return done("Bacaan tercatat. Terus pertahankan! 📖");
  });
}

export async function finishBook(id: string) {
  return guard(async () => {
    const { user, db } = await requireUser();
    const { rows } = await db.query<{ title: string; author: string | null }>(
      "update readings set status = 'finished', finished_on = $1 where id = $2 and user_id = $3 returning title, author",
      [today(), id, user.id]
    );
    return rows[0]
      ? done("Buku ditandai selesai 🎉", reviewLink(rows[0].title, rows[0].author))
      : { ok: false, message: "Buku tidak ditemukan." };
  });
}

export async function reopenBook(id: string) {
  return guard(async () => {
    const { user, db } = await requireUser();
    const { rowCount } = await db.query(
      "update readings set status = 'reading', finished_on = null where id = $1 and user_id = $2",
      [id, user.id]
    );
    return rowCount ? done("Buku kembali ke daftar sedang dibaca.") : { ok: false, message: "Buku tidak ditemukan." };
  });
}

export async function deleteBook(id: string) {
  return guard(async () => {
    const { user, db } = await requireUser();
    const { rowCount } = await db.query("delete from readings where id = $1 and user_id = $2", [id, user.id]);
    return rowCount ? done("Buku dan catatannya dihapus.") : { ok: false, message: "Buku tidak ditemukan." };
  });
}

export async function deleteLog(id: string) {
  return guard(async () => {
    const { user, db } = await requireUser();
    const { rowCount } = await db.query("delete from reading_logs where id = $1 and user_id = $2", [id, user.id]);
    return rowCount ? done("Catatan dihapus.") : { ok: false, message: "Catatan tidak ditemukan." };
  });
}
