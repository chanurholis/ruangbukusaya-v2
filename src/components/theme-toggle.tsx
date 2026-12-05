"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { Toaster } from "sonner";
import { useTheme } from "@/hooks/use-theme";
import type { ThemePref } from "@/lib/theme";
import { cn } from "@/lib/utils";

const OPTIONS: { value: ThemePref; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Terang", icon: Sun },
  { value: "dark", label: "Gelap", icon: Moon },
  { value: "system", label: "Sistem", icon: Monitor },
];

/** Pilihan tema tiga opsi (footer & pengaturan akun). */
export function ThemeToggle({ className, showLabels = false }: { className?: string; showLabels?: boolean }) {
  const { pref, setTheme } = useTheme();
  return (
    <div role="radiogroup" aria-label="Tema tampilan" className={cn("inline-flex rounded-full border border-border p-0.5", className)}>
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const active = pref === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={showLabels ? undefined : label}
            title={label}
            onClick={() => setTheme(value)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground",
              active && "bg-muted text-foreground"
            )}
          >
            <Icon className="size-4" aria-hidden />
            {showLabels && label}
          </button>
        );
      })}
    </div>
  );
}

/** Tombol cepat terang ⇄ gelap di navbar desktop. */
export function ThemeButton({ className }: { className?: string }) {
  const { resolved, setTheme } = useTheme();
  const dark = resolved === "dark";
  const Icon = dark ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
      title={dark ? "Mode terang" : "Mode gelap"}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full text-foreground/65 transition-colors hover:bg-muted hover:text-foreground",
        className
      )}
    >
      <Icon className="size-[18px]" aria-hidden />
    </button>
  );
}

/** Toaster sonner yang mengikuti tema aktif. */
export function AppToaster() {
  const { resolved } = useTheme();
  return (
    <Toaster
      theme={resolved}
      position="top-center"
      richColors
      closeButton
      offset={{ top: 72 }}
      mobileOffset={{ top: 16 }}
      toastOptions={{ className: "font-sans" }}
    />
  );
}
