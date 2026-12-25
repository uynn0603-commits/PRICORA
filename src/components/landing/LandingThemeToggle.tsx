"use client";

import { Moon, Sun } from "lucide-react";
import { setColorMode } from "@/lib/color-mode";

export function LandingThemeToggle() {
  return (
    <button
      type="button"
      className="ld-theme"
      aria-label="Chuyển giao diện sáng tối"
      onClick={() => setColorMode(document.documentElement.classList.contains("dark") ? "light" : "dark")}
    >
      <Sun className="ld-theme-sun" size={18} />
      <Moon className="ld-theme-moon" size={18} />
    </button>
  );
}
