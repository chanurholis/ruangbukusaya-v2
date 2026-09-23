"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, House, SquarePen } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "Beranda", icon: House },
  { href: "/reviews", label: "Ulasan", icon: BookOpen },
  { href: "/editor", label: "Tulis", icon: SquarePen },
];

/** Floating bottom tab bar (mockup's Home / Read / … bar). */
export function TabBar() {
  const pathname = usePathname();

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="pointer-events-auto mx-auto flex max-w-sm rounded-full border border-black/5 bg-white/75 p-1.5 shadow-lg shadow-black/10 backdrop-blur-xl">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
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
