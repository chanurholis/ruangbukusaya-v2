// Node Tiptap "figure": gambar (sampul RBS CDN) dengan keterangan dan kredit sumber, disimpan sebagai
// <figure><img><figcaption>keterangan<small><a>Cover: …</a></small></figcaption></figure>.
// Satu blok utuh (atom): dipilih, dipindah atau dihapus sekaligus; diubah lewat dialog gambar.
import { Node } from "@tiptap/react";

export type FigureAttrs = {
  src: string;
  alt: string;
  width: number | null;
  height: number | null;
  caption: string;
  credit: string;
  creditUrl: string | null;
};

const attr = (fallback: unknown) => ({ default: fallback, rendered: false });
const num = (v: string | null) => (v && /^\d+$/.test(v) ? Number(v) : null);

export const Figure = Node.create({
  name: "figure",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return { src: attr(null), alt: attr(""), width: attr(null), height: attr(null), caption: attr(""), credit: attr(""), creditUrl: attr(null) };
  },

  parseHTML() {
    return [
      {
        tag: "figure",
        getAttrs: (el) => {
          const img = el.querySelector("img");
          const src = img?.getAttribute("src");
          if (!img || !src) return false;
          const caption = el.querySelector("figcaption");
          const small = caption?.querySelector("small");
          const text = caption
            ? [...caption.childNodes]
                .filter((n) => n !== small)
                .map((n) => n.textContent)
                .join("")
                .trim()
            : "";
          return {
            src,
            alt: img.getAttribute("alt") ?? "",
            width: num(img.getAttribute("width")),
            height: num(img.getAttribute("height")),
            caption: text,
            credit: small?.textContent?.trim() ?? "",
            creditUrl: small?.querySelector("a")?.getAttribute("href") ?? null,
          } satisfies FigureAttrs;
        },
      },
    ];
  },

  renderHTML({ node }) {
    const a = node.attrs as FigureAttrs;
    const img = ["img", { src: a.src, alt: a.alt, ...(a.width && a.height && { width: a.width, height: a.height }) }] as const;
    const credit = a.credit
      ? ["small", {}, a.creditUrl ? ["a", { href: a.creditUrl, target: "_blank", rel: "nofollow noopener noreferrer" }, a.credit] : a.credit]
      : null;
    if (!a.caption && !credit) return ["figure", {}, img];
    return ["figure", {}, img, ["figcaption", {}, ...(a.caption ? [a.caption] : []), ...(credit ? [credit] : [])]];
  },
});
