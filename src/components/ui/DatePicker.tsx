"use client";

import type { ChangeEvent, CSSProperties, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  calendarMonthCells,
  cn,
  formatDate,
  parseISODate,
  toISODate,
  VN_MONTH_OPTIONS,
  VN_WEEKDAY_LABELS,
} from "@/lib/format";
import { ui } from "@/lib/ui";
import { Icon } from "./Icon";

type PanelMode = "days" | "months";

type DatePickerProps = {
  id: string;
  value?: string;
  defaultValue?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  className?: string;
  placeholder?: string;
  "aria-invalid"?: boolean;
  "aria-label"?: string;
};

function anchorFrom(current: string, today: Date) {
  const parsed = parseISODate(current);
  return parsed ?? today;
}

export function DatePicker({
  id,
  value,
  defaultValue,
  onChange,
  disabled,
  required,
  name,
  className,
  placeholder = "Chọn ngày",
  "aria-invalid": ariaInvalid,
  "aria-label": ariaLabel,
}: DatePickerProps) {
  const controlled = value !== undefined;
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? "");
  const current = controlled ? (value ?? "") : uncontrolled;

  const selected = parseISODate(current);
  const selectedIso = selected ? toISODate(selected) : "";
  const today = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, []);
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() => anchorFrom(current, today).getFullYear());
  const [viewMonth, setViewMonth] = useState(() => anchorFrom(current, today).getMonth());
  const [panelMode, setPanelMode] = useState<PanelMode>("days");
  const wasOpen = useRef(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({});

  const panelId = `${id}-calendar`;

  const emit = (next: string) => {
    if (!controlled) setUncontrolled(next);
    onChange?.({ target: { value: next } } as ChangeEvent<HTMLInputElement>);
  };

  const positionPanel = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = Math.max(rect.width, 320);
    let left = rect.left;
    if (left + width > window.innerWidth - 8) left = window.innerWidth - width - 8;
    setPanelStyle({
      position: "fixed",
      top: rect.bottom + 6,
      left: Math.max(8, left),
      width,
      zIndex: 250,
    });
  }, []);

  useEffect(() => {
    if (open && !wasOpen.current) {
      const anchor = anchorFrom(current, today);
      setViewYear(anchor.getFullYear());
      setViewMonth(anchor.getMonth());
      setPanelMode("days");
    }
    wasOpen.current = open;
  }, [open, current, today]);

  useEffect(() => {
    if (!open) return;
    positionPanel();
    const onLayout = () => positionPanel();
    window.addEventListener("resize", onLayout);
    window.addEventListener("scroll", onLayout, true);
    return () => {
      window.removeEventListener("resize", onLayout);
      window.removeEventListener("scroll", onLayout, true);
    };
  }, [open, viewYear, viewMonth, positionPanel]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (triggerRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      if (target.closest("[data-floating-overlay]")) return;
      setOpen(false);
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (panelMode === "months") setPanelMode("days");
      else setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, panelMode]);

  const cells = useMemo(() => calendarMonthCells(viewYear, viewMonth), [viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const shiftYear = (delta: number) => {
    setViewYear((year) => year + delta);
  };

  const pickMonth = (month: number) => {
    setViewMonth(month);
    setPanelMode("days");
  };

  const pick = (date: Date) => {
    emit(toISODate(date));
    setOpen(false);
    triggerRef.current?.focus();
  };

  const display = current ? formatDate(current) : "";

  const panel =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-label="Chọn ngày"
            data-floating-overlay=""
            style={panelStyle}
            className="rounded-xl border border-line bg-surface-raised p-3 shadow-[0_16px_48px_color-mix(in_srgb,var(--brand-ink)_20%,transparent)] ring-1 ring-line/80"
            onMouseDown={(event) => event.stopPropagation()}
          >
            {panelMode === "days" ? (
              <>
                <div className="mb-3 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-mist transition hover:bg-canvas hover:text-ink"
                    aria-label="Tháng trước"
                  >
                    <Icon name="chevron-left" className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanelMode("months")}
                    className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold text-ink transition hover:bg-canvas"
                    aria-label="Chọn tháng và năm"
                  >
                    <span className="truncate">
                      Tháng {viewMonth + 1} năm {viewYear}
                    </span>
                    <Icon name="chevron-down" className="h-4 w-4 shrink-0 text-mist" />
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-mist transition hover:bg-canvas hover:text-ink"
                    aria-label="Tháng sau"
                  >
                    <Icon name="chevron-right" className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-7 gap-0.5 text-center text-[11px] font-semibold uppercase tracking-wide text-mist">
                  {VN_WEEKDAY_LABELS.map((label) => (
                    <span key={label} className="py-1">
                      {label}
                    </span>
                  ))}
                </div>
                <div className="mt-1 grid grid-cols-7 gap-0.5">
                  {cells.map(({ date, inMonth }, index) => {
                    const iso = toISODate(date);
                    const isSelected = selectedIso === iso;
                    const isToday = toISODate(today) === iso;
                    return (
                      <button
                        key={`${iso}-${index}`}
                        type="button"
                        onClick={() => pick(date)}
                        className={cn(
                          "grid h-9 w-full place-items-center rounded-lg text-sm transition",
                          inMonth ? "text-ink" : "text-mist/45",
                          isToday && !isSelected && "ring-1 ring-primary/35",
                          isSelected ? "bg-primary font-semibold text-white shadow-sm" : "hover:bg-canvas",
                        )}
                        aria-pressed={isSelected}
                      >
                        {date.getDate()}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setPanelMode("days")}
                    className="rounded-lg px-2 py-1.5 text-sm font-semibold text-mist transition hover:bg-canvas hover:text-ink"
                  >
                    ← Ngày
                  </button>
                  <p className="text-sm font-semibold text-ink">Chọn tháng</p>
                  <span className="w-[4.5rem]" aria-hidden />
                </div>
                <div className="mb-3 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => shiftYear(-1)}
                    className="grid h-9 w-9 place-items-center rounded-lg text-mist transition hover:bg-canvas hover:text-ink"
                    aria-label="Năm trước"
                  >
                    <Icon name="chevron-left" className="h-4 w-4" />
                  </button>
                  <span className="min-w-[5rem] text-center text-base font-semibold text-ink">Năm {viewYear}</span>
                  <button
                    type="button"
                    onClick={() => shiftYear(1)}
                    className="grid h-9 w-9 place-items-center rounded-lg text-mist transition hover:bg-canvas hover:text-ink"
                    aria-label="Năm sau"
                  >
                    <Icon name="chevron-right" className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {VN_MONTH_OPTIONS.map((month) => {
                    const index = Number(month.value);
                    const active = index === viewMonth;
                    return (
                      <button
                        key={month.value}
                        type="button"
                        onClick={() => pickMonth(index)}
                        className={cn(
                          "rounded-lg px-2 py-2.5 text-sm font-medium transition",
                          active ? "bg-primary font-semibold text-white shadow-sm" : "text-ink hover:bg-canvas",
                        )}
                      >
                        {month.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
              <button
                type="button"
                onClick={() => {
                  emit("");
                  setOpen(false);
                }}
                className="rounded-lg px-2 py-1.5 text-sm font-semibold text-primary transition hover:bg-primary/10"
              >
                Xóa
              </button>
              <button
                type="button"
                onClick={() => pick(today)}
                className="rounded-lg px-2 py-1.5 text-sm font-semibold text-primary transition hover:bg-primary/10"
              >
                Hôm nay
              </button>
            </div>
          </div>,
          document.body,
        )
      : null;

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen((value) => !value);
    } else if (event.key === "ArrowDown" && !open) {
      event.preventDefault();
      setOpen(true);
    }
  };

  return (
    <>
      {name ? <input type="hidden" name={name} value={current} required={required && !current} /> : null}
      <button
        ref={triggerRef}
        type="button"
        id={id}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-invalid={ariaInvalid}
        onClick={() => !disabled && setOpen((value) => !value)}
        onKeyDown={onTriggerKeyDown}
        className={cn(
          ui.input,
          "flex w-full cursor-pointer items-center justify-between gap-2 pr-3 text-left transition",
          open && "border-primary ring-4 ring-primary/10",
          !current && "text-mist",
          disabled && "cursor-not-allowed opacity-40",
          className,
        )}
      >
        <span className="truncate">{display || placeholder}</span>
        <Icon name="calendar" className="h-4 w-4 shrink-0 text-mist" aria-hidden />
      </button>
      {panel}
    </>
  );
}