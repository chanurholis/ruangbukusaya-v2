/** Data terstruktur schema.org. `<` di-escape agar isi dari pengguna tidak bisa menutup tag <script>. */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
