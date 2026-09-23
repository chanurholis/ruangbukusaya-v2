"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookMarked, BookOpen, House, LogIn, SquarePen, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { SITE_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "Beranda", icon: House },
  { href: "/reviews", label: "Ulasan", icon: BookOpen },
  { href: "/editor", label: "Tulis", icon: SquarePen },
  { href: "/reading", label: "Bacaan", icon: BookMarked },
];

function useTabs() {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  // Server selalu render "Masuk" (layout tidak baca cookie agar ISR tetap jalan); tunggu mount agar hydration cocok
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const account = mounted && session
    ? { href: "/account", label: "Akun", icon: UserRound }
    : { href: "/login", label: "Masuk", icon: LogIn };
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return { tabs: [...tabs, account], isActive };
}

/** Floating bottom tab bar (mockup's Home / Read / … bar), mobile only. */
export function TabBar() {
  const { tabs, isActive } = useTabs();

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
      <div className="pointer-events-auto mx-auto flex max-w-sm rounded-full border border-black/5 bg-white/75 p-1.5 shadow-lg shadow-black/10 backdrop-blur-xl">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-xs font-medium text-foreground/70 transition-colors",
                active ? "bg-black/[0.06] text-foreground" : "hover:text-foreground"
              )}
            >
              <Icon className="size-6" strokeWidth={1.75} aria-hidden />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** Sticky top bar, tablet & desktop (replaces the tab bar from md up). */
export function TopNav() {
  const { tabs, isActive } = useTabs();
  const [home, reviews, write, reading, account] = tabs;

  return (
    <header className="sticky top-0 z-40 hidden border-b border-border bg-background/85 backdrop-blur-xl md:block">
      <nav className="site-container flex h-14 items-center gap-6">
        <Link href="/" className="mr-auto text-[17px] font-extrabold tracking-tight">
          {SITE_NAME}
        </Link>
        {[home, reviews, reading, account].map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={cn(
              "text-sm font-medium text-foreground/65 transition-colors hover:text-foreground",
              isActive(href) && "text-foreground"
            )}
          >
            {label}
          </Link>
        ))}
        <Link href={write.href} className="btn-pill h-9 gap-1.5 px-4 text-sm">
          <write.icon className="size-4" aria-hidden />
          Tulis ulasan
        </Link>
      </nav>
    </header>
  );
}
