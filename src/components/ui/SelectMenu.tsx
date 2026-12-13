"use client";

import type { ChangeEvent, CSSProperties, KeyboardEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/format";
import { ui } from "@/lib/ui";
import { Icon } from "./Icon";

export type SelectOption = { value: string; label: string; disabled?: boolean };

type SelectMenuProps = {
  id: string;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  className?: string;
  placeholder?: string;
  size?: "default" | "compact";
  "aria-invalid"?: boolean;
  "aria-label"?: string;
};

export function SelectMenu({
  id,
  options,
  value,
  defaultValue,
  onChange,
  disabled,
  required,
  name,
  className,
  placeholder = "Chọn…",
  size = "default",
  "aria-invalid": ariaInvalid,
  "aria-label": ariaLabel,
}: SelectMenuProps) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});

  const controlled = value !== undefined;
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? options[0]?.value ?? "");
  const current = controlled ? value! : uncontrolled;

  const selected = options.find((item) => item.value === current);

  const commit = (next: string) => {
    if (!controlled) setUncontrolled(next);
    onChange?.({ target: { value: next } } as ChangeEvent<HTMLSelectElement>);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const listboxId = `${id}-listbox`;

  const positionMenu = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    setMenuStyle({
      position: "fixed",
      top: rect.bottom + 6,
      left: rect.left,
      width: rect.width,
      zIndex: 250,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    positionMenu();
    const idx = options.findIndex((item) => item.value === current);
    setHighlight(idx >= 0 ? idx : 0);
    const onLayout = () => positionMenu();
    window.addEventListener("resize", onLayout);
    window.addEventListener("scroll", onLayout, true);
    return () => {
      window.removeEventListener("resize", onLayout);
      window.removeEventListener("scroll", onLayout, true);
    };
  }, [open, current, options, positionMenu]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || listRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) setOpen(true);
      else setHighlight((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) setOpen(true);
      else setHighlight((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) {
        const option = options[highlight];
        if (option && !option.disabled) commit(option.value);
      } else setOpen(true);
    } else if (event.key === "Home" && open) {
      event.preventDefault();
      setHighlight(0);
    } else if (event.key === "End" && open) {
      event.preventDefault();
      setHighlight(options.length - 1);
    }
  };

  const menu =
    open && typeof document !== "undefined"
      ? createPortal(
          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={ariaLabel ? undefined : id}
            aria-label={ariaLabel}
            style={menuStyle}
            className="max-h-64 overflow-auto rounded-xl border border-line bg-surface-raised py-1 shadow-[0_16px_48px_color-mix(in_srgb,var(--brand-ink)_20%,transparent)] ring-1 ring-line/80"
            data-floating-overlay=""
          >
            {options.map((option, index) => {
              const picked = option.value === current;
              const active = index === highlight;
              return (
                <li
                  key={option.value}
                  role="option"
                  aria-selected={picked}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-sm text-ink transition-colors",
                    option.disabled && "pointer-events-none opacity-40",
                    active && "bg-canvas",
                    picked && !active && "bg-primary/10",
                  )}
                  onMouseEnter={() => setHighlight(index)}
                  onClick={() => !option.disabled && commit(option.value)}
                >
                  <span className={cn("truncate", picked && "font-semibold text-ink")}>{option.label}</span>
                  {picked ? <Icon name="check" className="h-4 w-4 shrink-0 text-primary" aria-hidden /> : <span className="w-4 shrink-0" />}
                </li>
              );
            })}
          </ul>,
          document.body,
        )
      : null;

  return (
    <>
      {name ? <input type="hidden" name={name} value={current} required={required} /> : null}
      <button
        ref={triggerRef}
        type="button"
        id={id}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-invalid={ariaInvalid}
        onClick={() => !disabled && setOpen((value) => !value)}
        onKeyDown={onTriggerKeyDown}
        className={cn(
          ui.input,
          "flex w-full cursor-pointer items-center justify-between gap-2 pr-3 text-left transition",
          size === "compact" && "h-9 rounded-lg text-sm",
          open && "border-primary ring-4 ring-primary/10",
          !selected && "text-mist",
          disabled && "cursor-not-allowed opacity-40",
          className,
        )}
      >
        <span className="truncate">{selected?.label ?? placeholder}</span>
        <Icon name="chevron-down" className={cn("h-4 w-4 shrink-0 text-mist transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {menu}
    </>
  );
}