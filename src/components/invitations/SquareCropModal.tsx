"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cropSquareJpeg, type SquareCropRegion } from "@/lib/media";
import { ui } from "@/lib/ui";

const VIEW = 320;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function SquareCropModal({
  src,
  onCancel,
  onConfirm,
}: {
  src: string;
  onCancel: () => void;
  onConfirm: (blob: Blob) => void | Promise<void>;
}) {
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [busy, onCancel]);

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

  const layout = useMemo(() => {
    if (!natural) return null;
    const minSide = Math.min(natural.w, natural.h);
    const baseScale = VIEW / minSide;
    const scale = baseScale * zoom;
    const drawW = natural.w * scale;
    const drawH = natural.h * scale;
    const maxX = Math.max(0, (drawW - VIEW) / 2);
    const maxY = Math.max(0, (drawH - VIEW) / 2);
    const x = clamp(offset.x, -maxX, maxX);
    const y = clamp(offset.y, -maxY, maxY);
    return { scale, drawW, drawH, x, y, maxX, maxY, minSide };
  }, [natural, offset.x, offset.y, zoom]);

  const region = (): SquareCropRegion | null => {
    if (!natural || !layout) return null;
    const size = natural.w > natural.h ? natural.h / zoom : natural.w / zoom;
    const side = Math.min(size, natural.w, natural.h);
    const centerX = natural.w / 2 - layout.x / layout.scale;
    const centerY = natural.h / 2 - layout.y / layout.scale;
    return {
      x: clamp(centerX - side / 2, 0, natural.w - side),
      y: clamp(centerY - side / 2, 0, natural.h - side),
      size: side,
    };
  };

  const save = async () => {
    const crop = region();
    if (!crop) return;
    setBusy(true);
    setError("");
    try {
      const blob = await cropSquareJpeg(src, crop);
      if (!blob) throw new Error("Không cắt được ảnh.");
      await onConfirm(blob);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không lưu được ảnh chia sẻ.");
      setBusy(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/50 px-4" onClick={(event) => event.target === event.currentTarget && !busy && onCancel()}>
      <div className="w-full max-w-md rounded-2xl bg-surface p-5 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="share-crop-title">
        <h2 id="share-crop-title" className="text-lg font-semibold tracking-tight">
          Cắt ảnh chia sẻ
        </h2>
        <p className="mt-1 text-sm text-mist">Khung vuông 1:1, lưới 3×3 để canh chủ thể. Kéo ảnh để đổi vị trí, kéo thanh để phóng to.</p>
        <div
          className="relative mx-auto mt-4 overflow-hidden rounded-2xl bg-canvas ring-1 ring-line"
          style={{ width: VIEW, height: VIEW, touchAction: "none" }}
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
          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_2px_rgba(255,255,255,0.9)]" aria-hidden="true">
            {[1, 2].map((line) => (
              <span key={`v${line}`} className="absolute inset-y-0 w-px bg-white/85 shadow-[0_0_0_0.5px_rgba(0,0,0,0.45)]" style={{ left: `${(line * 100) / 3}%` }} />
            ))}
            {[1, 2].map((line) => (
              <span key={`h${line}`} className="absolute inset-x-0 h-px bg-white/85 shadow-[0_0_0_0.5px_rgba(0,0,0,0.45)]" style={{ top: `${(line * 100) / 3}%` }} />
            ))}
          </div>
        </div>
        <label className="mt-4 block text-sm text-mist">
          Phóng to
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            disabled={!layout || busy}
            onChange={(event) => {
              const next = Number(event.target.value);
              setZoom(next);
              setOffset((current) => {
                if (!natural) return current;
                const minSide = Math.min(natural.w, natural.h);
                const scale = (VIEW / minSide) * next;
                const maxX = Math.max(0, (natural.w * scale - VIEW) / 2);
                const maxY = Math.max(0, (natural.h * scale - VIEW) / 2);
                return { x: clamp(current.x, -maxX, maxX), y: clamp(current.y, -maxY, maxY) };
              });
            }}
            className="mt-2 w-full accent-[var(--primary)]"
          />
        </label>
        {error ? <p className="mt-2 text-xs font-medium text-rose-600">{error}</p> : null}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className={ui.secondary} disabled={busy} onClick={onCancel}>
            Hủy
          </button>
          <button type="button" className={ui.primary} disabled={!layout || busy} onClick={() => void save()}>
            {busy ? "Đang lưu…" : "Lưu ảnh"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
