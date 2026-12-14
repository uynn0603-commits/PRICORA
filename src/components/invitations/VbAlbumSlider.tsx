"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { createPortal } from "react-dom";

import { CroppedPhoto } from "./CroppedPhoto";
import type { PhotoCrop } from "@/lib/invitation-content";

export interface AlbumSlide {
  key: string;
  src: string;
  alt: string;
  crop?: PhotoCrop | null;
}

const AUTOPLAY_MS = 3800;
const SHIFT = [0, 42, 84];
const SCALE = [1, 0.82, 0.66];
const OPACITY = [1, 0.92, 0.55];

function relativeOffset(index: number, active: number, total: number): number {
  let offset = index - active;
  if (offset > total / 2) offset -= total;
  if (offset < -total / 2) offset += total;
  return offset;
}

function slideStyle(offset: number): CSSProperties {
  const depth = Math.abs(offset);
  if (depth > 2) return { opacity: 0, transform: `translateX(${Math.sign(offset) * 110}%) scale(0.5)`, zIndex: 0, pointerEvents: "none" };
  return {
    opacity: OPACITY[depth],
    transform: `translateX(${Math.sign(offset) * SHIFT[depth]}%) scale(${SCALE[depth]})`,
    zIndex: 10 - depth,
  };
}

export function VbAlbumSlider({ slides }: { slides: AlbumSlide[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const dragStart = useRef<number | null>(null);
  const swiped = useRef(false);
  const total = slides.length;

  useEffect(() => {
    if (total < 2 || paused || viewing !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % total), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [total, paused, active, viewing]);

  if (!total) return null;

  const go = (next: number) => setActive(((next % total) + total) % total);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragStart.current = event.clientX;
    swiped.current = false;
    setPaused(true);
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (dragStart.current !== null) {
      const delta = event.clientX - dragStart.current;
      if (Math.abs(delta) > 40) {
        swiped.current = true;
        go(active + (delta < 0 ? 1 : -1));
      }
    }
    dragStart.current = null;
    setPaused(false);
  };

  return (
    <div>
      <div
        className="relative mx-auto aspect-[4/3.4] w-full touch-pan-y select-none overflow-hidden"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => {
          dragStart.current = null;
          setPaused(false);
        }}
        onMouseEnter={() => setPaused(true)}
        role="region"
        aria-roledescription="carousel"
        aria-label="Album ảnh"
      >
        {slides.map((slide, index) => {
          const offset = relativeOffset(index, active, total);
          return (
            <button
              key={slide.key}
              type="button"
              tabIndex={offset === 0 ? 0 : -1}
              aria-hidden={offset !== 0}
              aria-label={offset === 0 ? `Xem ảnh lớn: ${slide.alt}` : undefined}
              onClick={() => {
                if (swiped.current) swiped.current = false;
                else if (offset !== 0) go(index);
                else setViewing(index);
              }}
              className="vb-album-slide absolute left-1/2 top-[4%] h-[92%] w-[52%] -ml-[26%] overflow-hidden rounded-2xl bg-white shadow-[0_6px_14px_rgb(77_20_23/0.08)]"
              style={slideStyle(offset)}
            >
              <CroppedPhoto src={slide.src} alt={slide.alt} crop={slide.crop} draggable={false} className="h-full w-full" loading={Math.abs(offset) <= 1 ? "eager" : "lazy"} />
            </button>
          );
        })}
      </div>

      {total > 1 ? (
        <div className="mt-4 flex items-center justify-center gap-1.5" role="tablist" aria-label="Chọn ảnh">
          {slides.map((slide, index) => (
            <button
              key={slide.key}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`Ảnh ${index + 1}`}
              onClick={() => go(index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${index === active ? "w-6 bg-[var(--vb-rose-brown)]" : "w-1.5 bg-[var(--vb-rose-brown)]/35"}`}
            />
          ))}
        </div>
      ) : null}

      {viewing !== null ? (
        <AlbumLightbox
          slides={slides}
          index={viewing}
          onIndex={(next) => {
            setViewing(next);
            go(next);
          }}
          onClose={() => setViewing(null)}
        />
      ) : null}
    </div>
  );
}

function AlbumLightbox({
  slides,
  index,
  onIndex,
  onClose,
}: {
  slides: AlbumSlide[];
  index: number;
  onIndex: (next: number) => void;
  onClose: () => void;
}) {
  const total = slides.length;
  const thumbs = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);
  const handlers = useRef({ onIndex, onClose, index });
  useEffect(() => {
    handlers.current = { onIndex, onClose, index };
  });

  const step = (delta: number) => onIndex((((index + delta) % total) + total) % total);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      const { onIndex: setIndex, onClose: close, index: current } = handlers.current;
      if (event.key === "Escape") close();
      else if (event.key === "ArrowRight") setIndex((current + 1) % total);
      else if (event.key === "ArrowLeft") setIndex((current - 1 + total) % total);
      else return;
      event.stopPropagation();
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = previous;
    };
  }, [total]);

  useEffect(() => {
    const strip = thumbs.current;
    const thumb = strip?.children[index] as HTMLElement | undefined;
    if (strip && thumb) strip.scrollTo({ left: thumb.offsetLeft - strip.clientWidth / 2 + thumb.clientWidth / 2, behavior: "smooth" });
  }, [index]);

  const slide = slides[index];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xem ảnh"
      className="vb-lightbox fixed inset-0 z-[90] flex flex-col bg-black/80 text-white backdrop-blur-sm"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="flex shrink-0 items-center justify-between px-4 pt-3">
        <span className="rounded-full bg-black/40 px-2.5 py-1 text-sm tabular-nums">
          {index + 1} / {total}
        </span>
        <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center text-2xl leading-none text-white/90 hover:text-white" aria-label="Đóng">
          ✕
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-10 py-4"
        onClick={(event) => event.target === event.currentTarget && onClose()}
        onPointerDown={(event) => {
          dragStart.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (dragStart.current === null) return;
          const delta = event.clientX - dragStart.current;
          dragStart.current = null;
          if (Math.abs(delta) > 40) step(delta < 0 ? 1 : -1);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={slide.key} src={slide.src} alt={slide.alt} draggable={false} className="vb-lightbox-image max-h-full max-w-full select-none rounded-xl object-contain shadow-2xl" />

        {total > 1 ? (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute left-1 top-1/2 grid h-11 w-9 -translate-y-1/2 place-items-center text-3xl leading-none text-white/85 hover:text-white"
              aria-label="Ảnh trước"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute right-1 top-1/2 grid h-11 w-9 -translate-y-1/2 place-items-center text-3xl leading-none text-white/85 hover:text-white"
              aria-label="Ảnh sau"
            >
              ›
            </button>
          </>
        ) : null}
      </div>

      {total > 1 ? (
        <div ref={thumbs} className="flex shrink-0 gap-2 overflow-x-auto px-6 pb-5 pt-2 [scrollbar-width:none]">
          {slides.map((item, thumbIndex) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onIndex(thumbIndex)}
              aria-label={`Ảnh ${thumbIndex + 1}`}
              aria-current={thumbIndex === index}
              className={`h-14 w-12 shrink-0 overflow-hidden rounded-md border-2 transition sm:h-16 sm:w-14 ${
                thumbIndex === index ? "border-[#7a2a30] opacity-100" : "border-transparent opacity-60 hover:opacity-90"
              }`}
            >
              <CroppedPhoto src={item.src} alt="" crop={item.crop} className="h-full w-full" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}
    </div>,
    document.body,
  );
}
