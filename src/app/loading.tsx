// Loader navigasi: buku yang halamannya dibalik, di atas latar blur dengan gerimis.
const drops = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  animationDelay: `${((i * 53) % 100) / 100}s`,
  animationDuration: `${0.7 + ((i * 29) % 50) / 100}s`,
}));

export default function Loading() {
  return (
    <div role="status" aria-label="Memuat halaman" className="loader fixed inset-0 z-[60] grid place-items-center bg-background/60 backdrop-blur-md">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {drops.map((style, i) => (
          <span key={i} className="drizzle" style={style} />
        ))}
      </div>

      <div className="flex flex-col items-center gap-4">
        <div aria-hidden className="book">
          <div className="book-page book-left" />
          <div className="book-page book-right" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="book-leaf" style={{ animationDelay: `${i * 0.45}s` }} />
          ))}
        </div>
        <p className="kicker">Membuka halaman…</p>
      </div>
    </div>
  );
}
