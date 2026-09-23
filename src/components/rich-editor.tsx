"use client";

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
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { countWords } from "@/lib/validation";

type Tool = {
  label: string;
  icon: LucideIcon;
  run: (e: Editor) => void;
  active?: (e: Editor) => boolean;
};

// ponytail: tautan & gambar lewat window.prompt (URL saja); ganti dengan popover/upload bila perlu
function setLink(e: Editor) {
  const prev = e.getAttributes("link").href as string | undefined;
  const url = window.prompt("Alamat tautan (kosongkan untuk menghapus)", prev ?? "https://");
  if (url === null) return;
  const chain = e.chain().focus().extendMarkRange("link");
  if (url.trim() === "" || url === "https://") chain.unsetLink().run();
  else chain.setLink({ href: url.trim() }).run();
}

function addImage(e: Editor) {
  const src = window.prompt("Alamat gambar (https://…)");
  if (src?.trim()) e.chain().focus().setImage({ src: src.trim() }).run();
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
    { label: "Tautan", icon: Link2, run: setLink, active: (e) => e.isActive("link") },
    { label: "Gambar", icon: ImagePlus, run: addImage },
  ],
];

const tools = groups.flat();

export function RichEditor({
  content,
  onChange,
  placeholder,
  invalid,
}: {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
  invalid?: boolean;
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
                  onClick={() => editor && tool.run(editor)}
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
        {words} kata · ±{Math.max(1, Math.ceil(words / 200))} mnt baca
      </p>
    </div>
  );
}
