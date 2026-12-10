"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  Loader2,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldError } from "@/components/field-error";
import { cn, readMinutes } from "@/lib/utils";
import { countWords } from "@/lib/validation";
import { UPLOAD_ACCEPT, uploadImage } from "@/lib/upload-client";
import type { Cover } from "@/lib/cdn";
import { Figure } from "@/components/editor-figure";
import { CoverInsertForm } from "@/components/cover-picker";

type Tool = {
  label: string;
  icon: LucideIcon;
  run: (e: Editor) => unknown; // mengembalikan Prompt bila perlu dialog URL
  active?: (e: Editor) => boolean;
};

type Prompt = "link" | "image";

type ImageOptions = { canUpload: boolean; covers: Cover[]; bookTitle: string };

/** Dialog URL untuk tautan & gambar (pengganti window.prompt). Gambar: sampul RBS CDN, unggahan, atau alamat https. */
function UrlDialog({
  kind,
  editor,
  onClose,
  ...image
}: ImageOptions & {
  kind: Prompt | null;
  editor: Editor | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={!!kind} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto p-5 sm:max-w-lg">
        {/* Isi dialog dipasang ulang tiap dibuka, jadi state awalnya selalu segar */}
        {kind === "link" && editor && <UrlForm kind="link" editor={editor} onClose={onClose} canUpload={false} />}
        {kind === "image" && editor && <ImageForm editor={editor} onClose={onClose} {...image} />}
      </DialogContent>
    </Dialog>
  );
}

/** Dialog gambar: tab "Sampul CDN" (figure dengan kredit) dan tab unggah/alamat gambar. */
function ImageForm({ editor, onClose, canUpload, covers, bookTitle }: ImageOptions & { editor: Editor; onClose: () => void }) {
  const [tab, setTab] = useState<"cdn" | "url">(() => (covers.length && !editor.isActive("image") ? "cdn" : "url"));
  const tabs = [
    { id: "cdn", label: "Sampul CDN" },
    { id: "url", label: canUpload ? "Unggah / tautan" : "Tautan gambar" },
  ] as const;
  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-lg font-extrabold">{editor.isActive("figure") ? "Ganti gambar" : "Sisipkan gambar"}</DialogTitle>
        <DialogDescription>
          {tab === "cdn"
            ? "Pilih sampul buku dari RBS CDN. Kredit sumber sampul ditambahkan otomatis di bawah gambar."
            : `${canUpload ? "Unggah dari perangkat atau tempel" : "Tempel"} alamat gambar (https://…). Teks alternatif membantu pembaca layar dan mesin pencari.`}
        </DialogDescription>
      </DialogHeader>
      {covers.length > 0 && (
        <div role="tablist" aria-label="Sumber gambar" className="flex gap-1 rounded-full bg-muted p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`image-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="image-tabpanel"
              onClick={() => setTab(t.id)}
              className={cn(
                "h-8 flex-1 rounded-full text-[13px] font-semibold transition-colors",
                tab === t.id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
      <div role={covers.length ? "tabpanel" : undefined} id="image-tabpanel" aria-labelledby={covers.length ? `image-tab-${tab}` : undefined}>
        {tab === "cdn" ? (
          <CoverInsertForm covers={covers} editor={editor} initialQuery={bookTitle} onClose={onClose} />
        ) : (
          <UrlForm kind="image" editor={editor} onClose={onClose} canUpload={canUpload} bare />
        )}
      </div>
    </>
  );
}

function UrlForm({
  kind,
  editor,
  onClose,
  canUpload,
  bare,
}: {
  kind: Prompt;
  editor: Editor;
  onClose: () => void;
  canUpload: boolean;
  /** Tanpa judul dialog (sudah ada di ImageForm). */
  bare?: boolean;
}) {
  const link = kind === "link";
  // Tautan: isi awal dengan href tautan yang sedang dipilih
  const [url, setUrl] = useState(() => (link ? ((editor.getAttributes("link").href as string | undefined) ?? "") : ""));
  const [alt, setAlt] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setUploading(true);
    setError("");
    const result = await uploadImage(file);
    setUploading(false);
    if (!result.ok) return setError(result.message);
    setUrl(result.url);
    if (!alt) setAlt(file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").slice(0, 120));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation(); // jangan ikut submit form ulasan
    const value = url.trim();
    if (link) {
      const chain = editor.chain().focus().extendMarkRange("link");
      if (!value) chain.unsetLink().run();
      else if (!/^(https?:\/\/|mailto:)/i.test(value)) return setError("Awali dengan https:// atau mailto:");
      else chain.setLink({ href: value }).run();
    } else {
      if (!/^https:\/\/\S+$/i.test(value)) return setError(canUpload ? "Unggah gambar atau tempel alamat https://" : "Alamat gambar harus diawali https://");
      editor.chain().focus().setImage({ src: value, alt: alt.trim() || undefined }).run();
    }
    onClose();
  }

  return (
    <>
      {!bare && (
        <DialogHeader>
          <DialogTitle className="text-lg font-extrabold">{link ? "Tautan" : "Sisipkan gambar"}</DialogTitle>
          <DialogDescription>
            {link
              ? "Tempel alamat tautan. Kosongkan untuk menghapus tautan."
              : `${canUpload ? "Unggah dari perangkat atau tempel" : "Tempel"} alamat gambar (https://…). Teks alternatif membantu pembaca layar dan mesin pencari.`}
          </DialogDescription>
        </DialogHeader>
      )}
      <form noValidate onSubmit={submit} className="space-y-4">
        {!link && canUpload && (
          <div>
            <input
              ref={fileRef}
              type="file"
              accept={UPLOAD_ACCEPT}
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = ""; // file yang sama bisa dipilih lagi
                if (file) upload(file);
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border px-4 py-5 text-sm font-semibold text-foreground/80 transition-colors hover:bg-muted disabled:opacity-60"
            >
              {uploading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Upload className="size-4" aria-hidden />}
              {uploading ? "Mengunggah…" : "Unggah dari perangkat"}
            </button>
            {url && /^https:\/\//.test(url) && !uploading && (
              // eslint-disable-next-line @next/next/no-img-element -- pratinjau URL bebas, bukan aset halaman
              <img src={url} alt="" className="mt-3 max-h-40 rounded-lg border border-border object-contain" />
            )}
          </div>
        )}
        <div>
          <label htmlFor="url-dialog" className="text-[13px] font-semibold text-foreground/80">
            Alamat {link ? "tautan" : "gambar"}
          </label>
          <Input
            id="url-dialog"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setError("");
            }}
            inputMode="url"
            autoComplete="off"
            placeholder="https://"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "url-dialog-error" : undefined}
            className="mt-1"
          />
          <FieldError name="url-dialog" message={error} />
        </div>
        {!link && (
          <div>
            <label htmlFor="alt-dialog" className="text-[13px] font-semibold text-foreground/80">
              Teks alternatif <span className="font-normal text-muted-foreground">(opsional)</span>
            </label>
            <Input id="alt-dialog" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="mis. Sampul novel Laut Bercerita" className="mt-1" />
          </div>
        )}
        <div className="flex justify-end gap-2">
          {link && editor.isActive("link") && (
            <button
              type="button"
              onClick={() => {
                editor.chain().focus().extendMarkRange("link").unsetLink().run();
                onClose();
              }}
              className="mr-auto inline-flex h-10 items-center rounded-full px-3 text-sm font-semibold text-destructive hover:bg-muted"
            >
              Hapus tautan
            </button>
          )}
          <button type="submit" className="btn-pill" disabled={uploading}>
            {link ? "Simpan tautan" : "Sisipkan"}
          </button>
        </div>
      </form>
    </>
  );
}

const groups: Tool[][] = [
  [
    { label: "Urungkan", icon: Undo2, run: (e) => e.chain().focus().undo().run() },
    { label: "Ulangi", icon: Redo2, run: (e) => e.chain().focus().redo().run() },
  ],
  [
    { label: "Subjudul", icon: Heading2, run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(), active: (e) => e.isActive("heading", { level: 2 }) },
    { label: "Sub-subjudul", icon: Heading3, run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(), active: (e) => e.isActive("heading", { level: 3 }) },
  ],
  [
    { label: "Tebal", icon: Bold, run: (e) => e.chain().focus().toggleBold().run(), active: (e) => e.isActive("bold") },
    { label: "Miring", icon: Italic, run: (e) => e.chain().focus().toggleItalic().run(), active: (e) => e.isActive("italic") },
    { label: "Garis bawah", icon: Underline, run: (e) => e.chain().focus().toggleUnderline().run(), active: (e) => e.isActive("underline") },
    { label: "Coret", icon: Strikethrough, run: (e) => e.chain().focus().toggleStrike().run(), active: (e) => e.isActive("strike") },
    { label: "Kode", icon: Code, run: (e) => e.chain().focus().toggleCode().run(), active: (e) => e.isActive("code") },
  ],
  [
    { label: "Daftar poin", icon: List, run: (e) => e.chain().focus().toggleBulletList().run(), active: (e) => e.isActive("bulletList") },
    { label: "Daftar bernomor", icon: ListOrdered, run: (e) => e.chain().focus().toggleOrderedList().run(), active: (e) => e.isActive("orderedList") },
    { label: "Kutipan", icon: Quote, run: (e) => e.chain().focus().toggleBlockquote().run(), active: (e) => e.isActive("blockquote") },
    { label: "Garis pemisah", icon: Minus, run: (e) => e.chain().focus().setHorizontalRule().run() },
  ],
  [
    { label: "Tautan", icon: Link2, run: () => "link", active: (e) => e.isActive("link") },
    { label: "Gambar", icon: ImagePlus, run: () => "image" },
  ],
];

const tools = groups.flat();

export function RichEditor({
  content,
  onChange,
  placeholder,
  invalid,
  canUpload = false,
  covers = [],
  bookTitle = "",
}: {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
  invalid?: boolean;
  /** Tombol unggah gambar hanya muncul bila penyimpanan sudah dikonfigurasi di server */
  canUpload?: boolean;
  /** Sampul RBS CDN untuk tab "Sampul CDN" di dialog gambar */
  covers?: Cover[];
  /** Judul buku yang diulas: kata kunci awal pencarian sampul */
  bookTitle?: string;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image,
      Figure,
      Placeholder.configure({ placeholder }),
    ],
    content,
    editorProps: {
      attributes: {
        class: "prose min-h-[50vh] outline-none",
        id: "content", // target fokus saat validasi gagal
        "aria-label": "Isi ulasan",
        "aria-describedby": "content-error",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e && {
        active: tools.map((t) => t.active?.(e) ?? false),
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
      },
  });

  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const words = countWords(content);

  return (
    <div className={cn("md:rounded-2xl md:border md:border-border", invalid && "md:border-destructive")}>
      <div
        role="toolbar"
        aria-label="Format teks"
        className="sticky top-0 z-30 -mx-4 flex gap-1 overflow-x-auto border-b border-border bg-background/95 px-4 py-2 backdrop-blur [scrollbar-width:none] md:top-14 md:mx-0 md:rounded-t-2xl md:px-3"
      >
        {groups.map((group, gi) => (
          <div key={gi} className="flex shrink-0 gap-0.5 border-l border-border pl-1 first:border-0 first:pl-0">
            {group.map((tool) => {
              const i = tools.indexOf(tool);
              const disabled =
                !editor ||
                (tool.label === "Urungkan" && !state?.canUndo) ||
                (tool.label === "Ulangi" && !state?.canRedo);
              return (
                <button
                  key={tool.label}
                  type="button"
                  title={tool.label}
                  aria-label={tool.label}
                  aria-pressed={tool.active ? !!state?.active[i] : undefined}
                  disabled={disabled}
                  onMouseDown={(ev) => ev.preventDefault()} // jaga seleksi teks tetap di editor
                  onClick={() => {
                    if (!editor) return;
                    const next = tool.run(editor);
                    if (next === "link" || next === "image") setPrompt(next);
                  }}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg text-foreground/75 transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30",
                    state?.active[i] && "bg-secondary text-primary hover:bg-secondary hover:text-primary"
                  )}
                >
                  <tool.icon className="size-[18px]" strokeWidth={2} aria-hidden />
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <EditorContent editor={editor} className="pt-5 md:px-6" />

      <p className="kicker mt-3 text-right font-medium md:mt-0 md:px-6 md:pb-4">
        {words} kata · ±{readMinutes(words)} mnt baca
      </p>

      <UrlDialog kind={prompt} editor={editor} onClose={() => setPrompt(null)} canUpload={canUpload} covers={covers} bookTitle={bookTitle} />
    </div>
  );
}
