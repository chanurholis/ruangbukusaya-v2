// Pengiriman email transaksional lewat Resend (REST API, tanpa SDK).
// ponytail: tanpa RESEND_API_KEY email tidak dikirim; isinya dicetak di log server (cukup untuk development)

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type Email = {
  to: string;
  subject: string;
  text: string;
  action?: { label: string; url: string };
  logLabel: string;
};

function html({ subject, text, action }: Email) {
  const paragraphs = text
    .split("\n\n")
    .filter((p) => !action || !p.includes(action.url))
    .map((p) => `<p style="margin:0 0 16px;line-height:1.6">${escape(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
  const button = action
    ? `<p style="margin:24px 0"><a href="${escape(action.url)}" style="display:inline-block;background:#1976D2;color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:999px">${escape(action.label)}</a></p>
       <p style="margin:0 0 16px;font-size:13px;color:#757575;line-height:1.5">Tombol tidak berfungsi? Salin tautan ini:<br><a href="${escape(action.url)}" style="color:#1976D2;word-break:break-all">${escape(action.url)}</a></p>`
    : "";
  return `<!doctype html><html lang="id"><body style="margin:0;background:#f2f2f2;font-family:Inter,Arial,sans-serif;color:#242424">
<div style="max-width:480px;margin:0 auto;padding:32px 16px"><div style="background:#fff;border-radius:20px;padding:28px">
<p style="margin:0 0 20px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#1976D2">Ruang Buku Saya</p>
<h1 style="margin:0 0 16px;font-size:20px">${escape(subject)}</h1>${paragraphs}${button}</div></div></body></html>`;
}

export async function sendEmail(email: Email) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[${email.logLabel}] ${email.to}: ${email.action?.url ?? email.text}`);
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Ruang Buku Saya <noreply@ruangbukusaya.blog>",
        to: email.to,
        subject: email.subject,
        text: email.text,
        html: html(email),
      }),
    });
    if (!res.ok) console.error(`[email] ${email.logLabel} gagal (${res.status}):`, await res.text());
  } catch (err) {
    console.error(`[email] ${email.logLabel} gagal:`, err);
  }
}
