// Tema terang/gelap: pilihan disimpan di localStorage, kelas .dark dipasang di <html>.
// Default terang (desain dasar situs); "Sistem" mengikuti prefers-color-scheme.

export type ThemePref = "light" | "dark" | "system";

export const THEME_KEY = "rbs:theme";
export const THEME_COLORS = { light: "#ffffff", dark: "#121212" } as const;

const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * Dijalankan inline di <head> sebelum halaman tergambar, jadi tidak ada kedipan tema terang.
 * Juga mengikuti perubahan tema sistem dan pilihan dari tab lain. Logikanya sama dengan applyTheme().
 */
export const THEME_SCRIPT = `(function(){var k=${JSON.stringify(THEME_KEY)},m=matchMedia(${JSON.stringify(DARK_QUERY)});function a(){var t;try{t=localStorage.getItem(k)}catch(e){}var d=t==="dark"||(t==="system"&&m.matches),r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";var c=document.querySelector('meta[name="theme-color"]');if(c)c.setAttribute("content",d?${JSON.stringify(THEME_COLORS.dark)}:${JSON.stringify(THEME_COLORS.light)})}a();document.addEventListener("DOMContentLoaded",a);m.addEventListener("change",a);addEventListener("storage",function(e){if(e.key===k)a()})})()`;

export function readThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "dark" || v === "system" ? v : "light";
  } catch {
    return "light";
  }
}

export function resolveTheme(pref: ThemePref): "light" | "dark" {
  return pref === "dark" || (pref === "system" && matchMedia(DARK_QUERY).matches) ? "dark" : "light";
}

export function applyTheme(pref: ThemePref) {
  const dark = resolveTheme(pref) === "dark";
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[dark ? "dark" : "light"]);
}

export { DARK_QUERY };
