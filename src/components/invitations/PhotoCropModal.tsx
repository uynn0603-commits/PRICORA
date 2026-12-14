"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CROP_ASPECTS, type CropAspect, type PhotoCrop } from "@/lib/invitation-content";
import { ui } from "@/lib/ui";

const VIEW_MAX = 320;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function viewSize(ratio: number) {
  if (ratio >= 1) return { w: VIEW_MAX, h: Math.round(VIEW_MAX / ratio) };
  return { w: Math.round(VIEW_MAX * ratio), h: VIEW_MAX };
}

export function PhotoCropModal({
  src,
  initial,
  onCancel,
  onConfirm,
}: {
  src: string;
  initial?: PhotoCrop | null;
  onCancel: () => void;
  onConfirm: (crop: PhotoCrop) => void;
}) {
  const [aspect, setAspect] = useState<CropAspect>(initial?.aspect || "portrait");
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [error, setError] = useState("");
  const restored = useRef(false);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const ratio = CROP_ASPECTS.find((item) => item.id === aspect)?.ratio || 2 / 3;
  const view = viewSize(ratio);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [onCancel]);

  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (!cancelled) setNatural({ w: image.naturalWidth || 1, h: image.naturalHeight || 1 });
    };
    image.onerror = () => {
      if (!cancelled) setError("Không tải được ảnh để cắt. Thử ảnh khác.");
    };
    image.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(() => {
    if (!natural || !initial || restored.current) return;
    restored.current = true;
    const maxCropW = Math.min(natural.w, natural.h * ratio);
    const cropW = initial.w * natural.w;
    const nextZoom = clamp(maxCropW / Math.max(cropW, 1), 1, 3);
    const scale = view.w / (maxCropW / nextZoom);
    const centerX = (initial.x + initial.w / 2) * natural.w;
    const centerY = (initial.y + initial.h / 2) * natural.h;
    setAspect(initial.aspect);
    setZoom(nextZoom);
    setOffset({
      x: (natural.w / 2 - centerX) * scale,
      y: (natural.h / 2 - centerY) * scale,
    });
  }, [initial, natural, ratio, view.w]);

  const layout = useMemo(() => {
    if (!natural) return null;
    const maxCropW = Math.min(natural.w, natural.h * ratio);
    const cropW = maxCropW / zoom;
    const cropH = cropW / ratio;
    const scale = view.w / cropW;
    const drawW = natural.w * scale;
    const drawH = natural.h * scale;
    const maxX = Math.max(0, (drawW - view.w) / 2);
    const maxY = Math.max(0, (drawH - view.h) / 2);
    const x = clamp(offset.x, -maxX, maxX);
    const y = clamp(offset.y, -maxY, maxY);
    return { scale, drawW, drawH, x, y, maxX, maxY, cropW, cropH };
  }, [natural, offset.x, offset.y, ratio, view.h, view.w, zoom]);

  const region = (): PhotoCrop | null => {
    if (!natural || !layout) return null;
    const centerX = natural.w / 2 - layout.x / layout.scale;
    const centerY = natural.h / 2 - layout.y / layout.scale;
    const x = clamp(centerX - layout.cropW / 2, 0, Math.max(0, natural.w - layout.cropW));
    const y = clamp(centerY - layout.cropH / 2, 0, Math.max(0, natural.h - layout.cropH));
    return {
      aspect,
      x: x / natural.w,
      y: y / natural.h,
      w: layout.cropW / natural.w,
      h: layout.cropH / natural.h,
    };
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/50 px-4" onClick={(event) => event.target === event.currentTarget && onCancel()}>
      <div className="w-full max-w-md rounded-2xl bg-surface p-5 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="photo-crop-title">
        <h2 id="photo-crop-title" className="text-lg font-semibold tracking-tight">
          Cắt khung hiển thị
        </h2>
        <p className="mt-1 text-sm text-mist">Chọn tỉ lệ, kéo để chỉnh vị trí. Ảnh gốc trong album không đổi.</p>
        <div className="mt-3 flex gap-2">
          {CROP_ASPECTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setAspect(item.id);
                setZoom(1);
                setOffset({ x: 0, y: 0 });
              }}
              className={`h-9 flex-1 rounded-xl border text-sm font-semibold ${
                aspect === item.id ? "border-primary bg-primary/10 text-primary" : "border-line text-ink hover:bg-canvas"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div
          className="relative mx-auto mt-4 overflow-hidden rounded-2xl bg-canvas ring-1 ring-line"
          style={{ width: view.w, height: view.h, touchAction: "none" }}
          onPointerDown={(event) => {
            if (!layout) return;
            (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, y: event.clientY, ox: layout.x, oy: layout.y };
          }}
          onPointerMove={(event) => {
            if (!drag.current || !layout) return;
            setOffset({
              x: clamp(drag.current.ox + (event.clientX - drag.current.x), -layout.maxX, layout.maxX),
              y: clamp(drag.current.oy + (event.clientY - drag.current.y), -layout.maxY, layout.maxY),
            });
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          {layout ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt=""
              draggable={false}
              className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
              style={{
                width: layout.drawW,
                height: layout.drawH,
                transform: `translate(calc(-50% + ${layout.x}px), calc(-50% + ${layout.y}px))`,
              }}
            />
          ) : (
            <div className="grid h-full place-items-center text-sm text-mist">Đang tải ảnh…</div>
          )}
          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_2px_rgba(255,255,255,0.85)]" />
        </div>
        <label className="mt-4 block text-sm text-mist">
          Phóng to
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            disabled={!layout}
            onChange={(event) => {
              const next = Number(event.target.value);
              setZoom(next);
              setOffset((current) => {
                if (!natural) return current;
                const maxCropW = Math.min(natural.w, natural.h * ratio);
                const cropW = maxCropW / next;
                const scale = view.w / cropW;
                const maxX = Math.max(0, (natural.w * scale - view.w) / 2);
                const maxY = Math.max(0, (natural.h * scale - view.h) / 2);
                return { x: clamp(current.x, -maxX, maxX), y: clamp(current.y, -maxY, maxY) };
              });
            }}
            className="mt-2 w-full accent-[var(--primary)]"
          />
        </label>
        {error ? <p className="mt-2 text-xs font-medium text-rose-600">{error}</p> : null}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className={ui.secondary} onClick={onCancel}>
            Hủy
          </button>
          <button
            type="button"
            className={ui.primary}
            disabled={!layout}
            onClick={() => {
              const crop = region();
              if (crop) onConfirm(crop);
            }}
          >
            Lưu cắt
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
