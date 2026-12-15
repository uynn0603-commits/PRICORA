"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/format";
import { ui } from "@/lib/ui";

export type ConfirmModalProps = {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmModal({
  open,
  title,
  message,
  confirmText = "Xác nhận",
  cancelText = "Hủy",
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[78] grid place-items-center bg-ink/40 px-4 backdrop-blur-[2px]"
      onClick={(event) => event.target === event.currentTarget && onCancel()}
    >
      <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-[0_20px_50px_rgba(25,24,39,0.18)]" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
        <div className="flex items-start gap-3">
          {danger ? (
            <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-rose-500/10 text-rose-600" aria-hidden="true">
              <Icon name="circle-alert" className="h-5 w-5" />
            </span>
          ) : null}
          <div className="min-w-0 flex-1">
            <h2 id="confirm-modal-title" className="text-lg font-semibold tracking-tight text-ink">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-mist">{message}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className={cn(ui.secondary, "sm:min-w-[6.5rem]")} onClick={onCancel}>
            {cancelText}
          </button>
          <button ref={confirmRef} type="button" className={cn(danger ? ui.danger : ui.primary, "sm:min-w-[6.5rem]")} onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}