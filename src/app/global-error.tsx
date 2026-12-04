"use client";

// Cadangan bila layout root sendiri gagal; harus merender <html> dan tanpa CSS aplikasi.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="id">
      <body style={{ fontFamily: "system-ui, sans-serif", textAlign: "center", padding: "6rem 1rem", color: "#242424" }}>
        <h1 style={{ fontSize: 28, fontWeight: 800 }}>Ruang Buku Saya sedang bermasalah</h1>
        <p style={{ color: "#757575" }}>Maaf, coba muat ulang beberapa saat lagi.</p>
        <button
          type="button"
          onClick={reset}
          style={{ marginTop: 16, height: 40, padding: "0 20px", borderRadius: 999, border: 0, background: "#1976D2", color: "#fff", fontWeight: 600 }}
        >
          Coba lagi
        </button>
      </body>
    </html>
  );
}
