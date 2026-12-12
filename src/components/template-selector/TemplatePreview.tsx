"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/format";
import { ui } from "@/lib/ui";
import { getTemplateMeta, listTemplates } from "../templates";
import { Icon } from "../ui/Icon";
import { PreviewDeviceToggle } from "../gallery/PreviewDeviceToggle";
import { CLOSE_ALBUM_PREVIEW_MESSAGE } from "../gallery/StudioGalleryBar";
import { DevicePreview, type Device } from "./DevicePreview";

// srcFor(templateId) decides which photos are shown: demo albums while creating, the
// album's own photos when changing an existing album's template.
export function TemplatePreview({
  templateId,
  srcFor,
  selectedId,
  onSelect,
  onClose,
  selectLabel = "Dùng giao diện này",
}: {
  templateId: string;
  srcFor: (id: string) => string;
  selectedId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
  selectLabel?: string;
}) {
  const [current, setCurrent] = useState(templateId);
  const [device, setDevice] = useState<Device>(() => (window.innerWidth < 768 ? "mobile" : "desktop"));
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    setCurrent(templateId);
  }, [templateId]);

  const templates = listTemplates();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== location.origin) return;
      if (event.data?.type === CLOSE_ALBUM_PREVIEW_MESSAGE) onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("message", onMessage);
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("message", onMessage);
      document.body.style.overflow = previous;
    };
  }, []);

  const meta = getTemplateMeta(current);
  const chosen = current === selectedId;
  const src = srcFor(current);
  const templateIndex = templates.findIndex((item) => item.id === current);

  const shiftTemplate = (delta: number) => {
    if (!templates.length) return;
    const next = templates[(templateIndex + delta + templates.length) % templates.length];
    setCurrent(next.id);
  };

  return createPortal(
    <div className="fixed inset-0 z-[65] flex flex-col bg-canvas text-ink" role="dialog" aria-modal="true" aria-labelledby="template-preview-title">
      <div className="flex shrink-0 flex-col gap-2 border-b border-line bg-surface/95 px-3 py-2.5 backdrop-blur sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <button ref={closeRef} type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-mist hover:bg-canvas hover:text-ink" aria-label="Đóng cửa sổ xem thử">
            <Icon name="x" className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h2 id="template-preview-title" className="text-sm font-semibold text-ink sm:text-base">
              Xem thử như khách
            </h2>
            <p className="text-xs text-mist">Chỉ xem trước — chọn giao diện trên các thẻ ở bước trước.</p>
          </div>
          <PreviewDeviceToggle device={device} onDevice={setDevice} variant="light" />
          <a
            href={src.replace(/[?&]embed=1/, "")}
            target="_blank"
            rel="noopener"
            className={cn(ui.secondary, "hidden h-9 px-3 text-xs md:inline-flex")}
          >
            <Icon name="external-link" className="h-3.5 w-3.5" /> Tab mới
          </a>
          <button
            type="button"
            onClick={() => {
              onSelect(current);
              if (!chosen) onClose();
            }}
            className={`${chosen ? ui.secondary : ui.primary} h-9 px-3 text-xs sm:px-4`}
            title={chosen ? "Giao diện này đã được chọn trên danh sách thẻ" : "Áp dụng giao diện đang xem và đóng cửa sổ"}
          >
            {chosen ? (
              <>
                <Icon name="check" className="h-4 w-4" /> Đã chọn
              </>
            ) : (
              selectLabel
            )}
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start sm:pl-11">
          <span className="text-xs font-medium text-mist">Đang xem thử</span>
          <div className="flex min-w-0 items-center gap-1 rounded-lg border border-line bg-canvas px-1">
            <button
              type="button"
              onClick={() => shiftTemplate(-1)}
              className="grid h-8 w-8 place-items-center rounded-md text-mist hover:bg-surface hover:text-ink"
              aria-label="Xem thử giao diện trước"
            >
              <Icon name="chevron-left" className="h-4 w-4" />
            </button>
            <span className="max-w-[min(52vw,16rem)] truncate px-1 text-sm font-semibold text-ink">{meta.name}</span>
            <button
              type="button"
              onClick={() => shiftTemplate(1)}
              className="grid h-8 w-8 place-items-center rounded-md text-mist hover:bg-surface hover:text-ink"
              aria-label="Xem thử giao diện sau"
            >
              <Icon name="chevron-right" className="h-4 w-4" />
            </button>
          </div>
          <span className="text-xs text-mist">{meta.style.join(" · ")}</span>
        </div>
      </div>
      <div className="min-h-0 flex-1 p-3 sm:p-6">
        <DevicePreview key={device} src={src} device={device} />
      </div>
    </div>,
    document.body,
  );
}
