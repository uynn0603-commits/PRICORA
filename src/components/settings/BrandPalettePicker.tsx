"use client";

import { useEffect, useRef, useState } from "react";
import { BRAND_PALETTES, findBrandPalette, paletteGradient, type BrandPalette } from "@/lib/brand-palettes";
import { cn } from "@/lib/format";
import { toast } from "@/lib/overlay";
import { applyBrand, getSettings, isOwner, updateSettings } from "@/lib/store";
import { useStore } from "@/lib/use-store";
import { Icon } from "@/components/ui/Icon";

function Swatch({ palette, size = "md" }: { palette: BrandPalette; size?: "sm" | "md" }) {
  return (
    <span
      className={cn("shrink-0 rounded-full shadow-inner ring-1 ring-black/10", size === "sm" ? "h-7 w-7" : "h-9 w-9")}
      style={{ background: paletteGradient(palette.primaryColor, palette.secondaryColor) }}
      aria-hidden="true"
    />
  );
}

export function BrandPalettePicker({
  variant = "menu",
  onPaletteApplied,
}: {
  variant?: "menu" | "panel";
  onPaletteApplied?: (palette: BrandPalette) => void;
}) {
  useStore();
  const owner = isOwner();
  const settings = getSettings();
  const active = findBrandPalette(settings.primaryColor, settings.secondaryColor);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (event: MouseEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [open]);

  const apply = (palette: BrandPalette) => {
    if (!owner) {
      toast("Chỉ chủ studio được đổi màu team.", "error");
      return;
    }
    updateSettings({
      primaryColor: palette.primaryColor,
      secondaryColor: palette.secondaryColor,
    });
    applyBrand(getSettings());
    onPaletteApplied?.(palette);
    toast(`Đã áp dụng bảng màu ${palette.name}`);
    setOpen(false);
  };

  if (variant === "panel") {
    return (
      <PalettePanel active={active} settings={settings} owner={owner} onPick={apply} />
    );
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="grid h-10 w-10 place-items-center rounded-xl text-ink hover:bg-canvas"
        aria-label="Bảng màu team"
        aria-expanded={open}
      >
        {active ? (
          <Swatch palette={active} size="sm" />
        ) : (
          <span
            className="h-7 w-7 rounded-full ring-1 ring-line"
            style={{ background: paletteGradient(settings.primaryColor, settings.secondaryColor) }}
          />
        )}
      </button>
      {open ? (
        <div className="absolute right-0 top-12 z-50 w-[min(100vw-2rem,260px)] rounded-2xl border border-line bg-surface p-2 shadow-[0_16px_40px_rgba(25,24,39,0.14)]">
          <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-mist">Bảng màu</p>
          <ul className="mt-0.5 max-h-[min(70vh,360px)] overflow-y-auto">
            {BRAND_PALETTES.map((palette) => {
              const selected = active?.id === palette.id;
              return (
                <li key={palette.id}>
                  <button
                    type="button"
                    onClick={() => apply(palette)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left text-sm font-medium transition hover:bg-canvas",
                      selected && "bg-primary/10",
                    )}
                  >
                    <Swatch palette={palette} />
                    <span className="min-w-0 flex-1 truncate text-ink">{palette.name}</span>
                    {selected ? <Icon name="check" className="h-4 w-4 shrink-0 text-primary" /> : null}
                  </button>
                </li>
              );
            })}
          </ul>
          {!owner ? <p className="mt-1 border-t border-line px-2 pt-2 text-[11px] leading-4 text-mist">Chỉ chủ studio thay đổi màu của team.</p> : null}
        </div>
      ) : null}
    </div>
  );
}

function PalettePanel({
  active,
  settings,
  owner,
  onPick,
}: {
  active: BrandPalette | null;
  settings: ReturnType<typeof getSettings>;
  owner: boolean;
  onPick: (palette: BrandPalette) => void;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-[13px] font-semibold text-ink">Bảng màu</legend>
      <p className="text-xs text-mist">Chọn tông màu cho nút, điểm nhấn trong admin và album gửi khách — giống menu bảng màu trên thanh trên.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {BRAND_PALETTES.map((palette) => {
          const selected = active?.id === palette.id;
          return (
            <button
              key={palette.id}
              type="button"
              disabled={!owner}
              onClick={() => onPick(palette)}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition",
                selected ? "border-primary bg-primary/6 ring-2 ring-primary/15" : "border-line hover:border-primary/35",
                !owner && "cursor-not-allowed opacity-60",
              )}
            >
              <Swatch palette={palette} />
              <span className="min-w-0 flex-1 text-sm font-semibold">{palette.name}</span>
              {selected ? <Icon name="check" className="h-4 w-4 text-primary" /> : null}
            </button>
          );
        })}
      </div>
      {!active ? (
        <p className="text-xs text-mist">
          Đang dùng màu tùy chỉnh ({settings.primaryColor} · {settings.secondaryColor}).
        </p>
      ) : null}
    </fieldset>
  );
}