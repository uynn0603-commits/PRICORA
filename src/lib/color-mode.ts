export type ColorMode = "light" | "dark" | "system";

const STORAGE_KEY = "picora-color-mode";

export function getColorMode(): ColorMode {
  if (typeof window === "undefined") return "system";
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark" || stored === "system") return stored;
  return "system";
}

export function setColorMode(mode: ColorMode) {
  localStorage.setItem(STORAGE_KEY, mode);
  applyColorMode(mode);
  window.dispatchEvent(new Event("picora-color-mode"));
}

export function isDarkMode(mode?: ColorMode): boolean {
  if (typeof window === "undefined") return false;
  const resolved = mode ?? getColorMode();
  if (resolved === "dark") return true;
  if (resolved === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function isEmbeddedPreview(): boolean {
  if (typeof location === "undefined") return false;
  return new URLSearchParams(location.search).get("embed") === "1";
}

/** Marketing pages follow the saved light/dark choice. Guest galleries keep their own art direction. */
export function isMarketingRoute(pathname: string): boolean {
  return pathname === "/" || pathname === "/dieu-khoan" || pathname === "/bao-mat";
}

export function isColorModeRoute(pathname: string): boolean {
  if (pathname.startsWith("/s/") || pathname.startsWith("/i/") || pathname.startsWith("/f/") || pathname.startsWith("/mau-thiep")) return false;
  if (isEmbeddedPreview()) return false;
  return true;
}

export function applyColorMode(mode?: ColorMode) {
  if (typeof document === "undefined") return;
  const dark = isDarkMode(mode);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  const meta = document.querySelector('meta[name="theme-color"]');
  const marketing = typeof location !== "undefined" && isMarketingRoute(location.pathname);
  if (meta) meta.setAttribute("content", dark ? (marketing ? "#12110E" : "#16141C") : marketing ? "#FFFFFF" : "#F8F8FC");
}

export function initColorModeListener() {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => {
    if (getColorMode() === "system") applyColorMode();
  };
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Inline in root layout to avoid flash before hydration. */
export const COLOR_MODE_BOOTSTRAP = `(function(){try{var p=location.pathname;if(p.indexOf('/s/')===0||p.indexOf('/i/')===0||p.indexOf('/f/')===0||p.indexOf('/mau-thiep')===0)return;if(location.search.indexOf('embed=1')!==-1)return;var m=localStorage.getItem('${STORAGE_KEY}')||'system';var d=m==='dark'||(m!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();`;