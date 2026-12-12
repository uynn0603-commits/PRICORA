"use client";

import { useEffect, useRef, useState } from "react";
import { getColorMode, isDarkMode, setColorMode, type ColorMode } from "@/lib/color-mode";
import { cn } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";

const OPTIONS: Array<{ id: ColorMode; label: string; icon: string }> = [
  { id: "light", label: "Sáng", icon: "sun" },
  { id: "dark", label: "Tối", icon: "moon" },
  { id: "system", label: "Theo hệ thống", icon: "monitor" },
];

export function ColorModeToggle() {
  const [mode, setMode] = useState<ColorMode>("system");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMode(getColorMode());
    const onChange = () => setMode(getColorMode());
    window.addEventListener("picora-color-mode", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("picora-color-mode", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDoc = (event: MouseEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [open]);

  const activeIcon = isDarkMode(mode) ? "moon" : "sun";

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="grid h-10 w-10 place-items-center rounded-xl text-ink hover:bg-canvas"
        aria-label="Chế độ sáng tối"
        aria-expanded={open}
      >
        <Icon name={activeIcon} className="h-[18px] w-[18px]" />
      </button>
      {open ? (
        <div className="absolute right-0 top-12 z-50 w-[min(100vw-2rem,240px)] rounded-2xl border border-line bg-surface p-2 shadow-[0_16px_40px_rgba(0,0,0,0.22)]">
          <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-mist">Giao diện</p>
          <ul className="mt-0.5">
            {OPTIONS.map((option) => {
              const selected = mode === option.id;
              return (
                <li key={option.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setColorMode(option.id);
                      setMode(option.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left text-sm font-medium transition hover:bg-canvas",
                      selected && "bg-primary/10 text-primary",
                    )}
                  >
                    <Icon name={option.icon} className="h-4 w-4 shrink-0" />
                    <span className="flex-1">{option.label}</span>
                    {selected ? <Icon name="check" className="h-4 w-4 shrink-0" /> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}