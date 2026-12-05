"use client";

import { useSyncExternalStore } from "react";
import { applyTheme, DARK_QUERY, readThemePref, resolveTheme, THEME_KEY, type ThemePref } from "@/lib/theme";

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  const mq = matchMedia(DARK_QUERY);
  const onStorage = (e: StorageEvent) => e.key === THEME_KEY && cb();
  mq.addEventListener("change", cb);
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    mq.removeEventListener("change", cb);
    removeEventListener("storage", onStorage);
  };
}

export function setTheme(pref: ThemePref) {
  try {
    if (pref === "light") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, pref);
  } catch {}
  applyTheme(pref);
  listeners.forEach((l) => l());
}

/** Pilihan tema (light/dark/system) dan tema yang berlaku. Server & hydration: terang. */
export function useTheme() {
  const pref = useSyncExternalStore(subscribe, readThemePref, () => "light" as const);
  const resolved = useSyncExternalStore(subscribe, () => resolveTheme(readThemePref()), () => "light" as const);
  return { pref, resolved, setTheme };
}
