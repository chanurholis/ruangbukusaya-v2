import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { DeleteAccountForm, JournalVisibility, NameForm, PasswordForm } from "./forms";

export const metadata: Metadata = { title: "Pengaturan akun", robots: { index: false } };

function Section({ title, description, children, danger }: { title: string; description: string; children: React.ReactNode; danger?: boolean }) {
  return (
    <section className={danger ? "rounded-2xl border border-destructive/30 p-5" : "rounded-2xl border border-border p-5"}>
      <h2 className={danger ? "text-lg font-extrabold tracking-tight text-destructive" : "text-lg font-extrabold tracking-tight"}>{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default async function SettingsPage() {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent("/account/settings")}`);

  const { rows } = db
    ? await db.query<{ has_password: boolean; journal_public: boolean }>(
        `select exists (select 1 from account where "userId" = u.id and "providerId" = 'credential' and password is not null) as has_password,
                u.journal_public
           from "user" u where u.id = $1`,
        [user.id]
      )
    : { rows: [] };
  const { has_password = false, journal_public = true } = rows[0] ?? {};

  return (
    <div className="site-container pt-8 md:pt-12">
      <Link href="/account" className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" aria-hidden />
        Profil
      </Link>
      <header className="mt-4 border-b border-border pb-5 md:pb-8">
        <p className="kicker">{user.email}</p>
        <h1 className="mt-1.5 text-[26px] font-extrabold leading-tight tracking-tight md:text-4xl">Pengaturan akun</h1>
      </header>

      <div className="mt-6 flex max-w-2xl flex-col gap-5 md:mt-8">
        <Section title="Nama tampilan" description="Nama yang tampil di ulasan dan profil publikmu. Alamat profil tidak berubah.">
          <NameForm name={user.name} />
        </Section>

        <Section
          title="Privasi jurnal bacaan"
          description="Atur apakah streak, heatmap dan buku yang sedang kamu baca tampil di profil publik. Catatan bacaan selalu privat."
        >
          <JournalVisibility initial={journal_public} username={user.username ?? ""} />
        </Section>

        <Section title="Tampilan" description="Pilih tema terang, gelap, atau ikuti pengaturan perangkat. Tersimpan di perangkat ini.">
          <ThemeToggle showLabels />
        </Section>

        <Section
          title="Kata sandi"
          description={has_password ? "Setelah diganti, sesi di perangkat lain otomatis keluar." : "Akunmu masuk lewat Google, jadi tidak memakai kata sandi."}
        >
          {has_password ? (
            <PasswordForm />
          ) : (
            <p className="text-sm text-muted-foreground">Kelola keamanan akun lewat akun Google-mu.</p>
          )}
        </Section>

        <Section
          danger
          title="Hapus akun"
          description="Akun, semua ulasan, rak buku dan catatan bacaanmu dihapus permanen. Tindakan ini tidak bisa dibatalkan."
        >
          <DeleteAccountForm needsPassword={has_password} />
        </Section>
      </div>
    </div>
  );
}
