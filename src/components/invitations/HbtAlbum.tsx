"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { CroppedPhoto } from "./CroppedPhoto";
import type { AlbumSlide } from "./VbAlbumSlider";

const AUTOPLAY_MS = 4000;
const SHIFT = [0, 62, 104];
const SCALE = [1, 0.8, 0.66];
const TILT = [0, 38, 48];
const OPACITY = [1, 0.95, 0.7];

function relativeOffset(index: number, active: number, total: number): number {
  let offset = index - active;
  if (offset > total / 2) offset -= total;
  if (offset < -total / 2) offset += total;
  return offset;
}

function slideStyle(offset: number): CSSProperties {
  const depth = Math.abs(offset);
  const side = Math.sign(offset);
  if (depth > 2) {
    return { opacity: 0, transform: `translateY(-50%) translateX(${side * 130}%) scale(0.5)`, zIndex: 0, pointerEvents: "none" };
  }
  return {
    opacity: OPACITY[depth],
    transform: `translateY(-50%) translateX(${side * SHIFT[depth]}%) scale(${SCALE[depth]}) rotateY(${-side * TILT[depth]}deg)`,
    zIndex: 10 - depth,
  };
}

/** Only a nested overflow scroller (phone preview). Page-level <main> on the live invite is not a viewport. */
function nestedScroller(from: HTMLElement | null): HTMLElement | null {
  let node = from?.parentElement ?? null;
  while (node && node !== document.body && node !== document.documentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight + 1) return node;
    node = node.parentElement;
  }
  return null;
}

function lightboxBox(from: HTMLElement | null): CSSProperties {
  const paper = (from?.closest(".hb-paper") as HTMLElement | null) ?? from;
  if (!paper) return { position: "fixed", inset: 0 };
  const col = paper.getBoundingClientRect();
  const scroller = nestedScroller(from);
  if (scroller) {
    const view = scroller.getBoundingClientRect();
    return { position: "fixed", top: view.top, left: col.left, width: col.width, height: view.height };
  }
  const vv = window.visualViewport;
  const viewTop = vv?.offsetTop ?? 0;
  const viewHeight = vv?.height ?? window.innerHeight;
  const top = Math.max(viewTop, col.top);
  const bottom = Math.min(viewTop + viewHeight, col.bottom);
  return {
    position: "fixed",
    top,
    left: col.left,
    width: col.width,
    height: Math.max(bottom - top, 0) || viewHeight,
  };
}

function Chevron({ dir, className }: { dir: "prev" | "next"; className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === "prev" ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} />
    </svg>
  );
}

function Arrow({ dir, onClick }: { dir: "prev" | "next"; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`hb-album-arrow ${dir === "prev" ? "left-[8%]" : "right-[8%]"}`} aria-label={dir === "prev" ? "Ảnh trước" : "Ảnh sau"}>
      <Chevron dir={dir} className="h-3.5 w-3.5" />
    </button>
  );
}

function HbtLightbox({
  slides,
  index,
  title,
  source,
  onIndex,
  onClose,
}: {
  slides: AlbumSlide[];
  index: number;
  title: string;
  source: HTMLElement | null;
  onIndex: (next: number) => void;
  onClose: () => void;
}) {
  const total = slides.length;
  const thumbs = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);
  const handlers = useRef({ onIndex, onClose, index });
  const [box, setBox] = useState<CSSProperties>(() => lightboxBox(source));

  useEffect(() => {
    handlers.current = { onIndex, onClose, index };
  });

  const step = (delta: number) => onIndex((((index + delta) % total) + total) % total);

  useEffect(() => {
    const scroller = nestedScroller(source);
    const sync = () => setBox(lightboxBox(source));
    sync();
    const prevScroller = scroller?.style.overflow ?? "";
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    if (scroller) scroller.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.addEventListener("resize", sync);
    window.visualViewport?.addEventListener("resize", sync);
    window.visualViewport?.addEventListener("scroll", sync);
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
      window.removeEventListener("resize", sync);
      window.visualViewport?.removeEventListener("resize", sync);
      window.visualViewport?.removeEventListener("scroll", sync);
      if (scroller) scroller.style.overflow = prevScroller;
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [source, total]);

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
      className="hb-lightbox"
      style={box}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="hb-lightbox-head">
        <p className="hb-lightbox-title">{title}</p>
        <button type="button" onClick={onClose} className="hb-lightbox-close" aria-label="Đóng">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <div
        className="hb-lightbox-stage"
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
        {total > 1 ? <p className="hb-lightbox-count">{index + 1}/{total}</p> : null}
        <div className="hb-lightbox-frame">
          <CroppedPhoto src={slide.src} alt={slide.alt} crop={slide.crop} draggable={false} className="h-full w-full" />
        </div>
        {total > 1 ? (
          <>
            <button type="button" onClick={() => step(-1)} className="hb-lightbox-nav is-prev" aria-label="Ảnh trước">
              <Chevron dir="prev" className="h-6 w-6" />
            </button>
            <button type="button" onClick={() => step(1)} className="hb-lightbox-nav is-next" aria-label="Ảnh sau">
              <Chevron dir="next" className="h-6 w-6" />
            </button>
          </>
        ) : null}
      </div>

      {total > 1 ? (
        <div ref={thumbs} className="hb-lightbox-thumbs">
          {slides.map((item, thumbIndex) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onIndex(thumbIndex)}
              aria-label={`Ảnh ${thumbIndex + 1}`}
              aria-current={thumbIndex === index ? "true" : undefined}
              className={`hb-lightbox-thumb${thumbIndex === index ? " is-active" : ""}`}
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

export function HbtAlbum({ slides, title = "Album ảnh" }: { slides: AlbumSlide[]; title?: string }) {
  const total = slides.length;
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(() => Math.min(2, Math.max(0, total - 1)));
  const [paused, setPaused] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const dragStart = useRef<number | null>(null);
  const swiped = useRef(false);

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
    <div ref={root}>
      <div
        className="hb-album-stage relative mx-auto w-full touch-pan-y select-none"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => {
          dragStart.current = null;
          setPaused(false);
        }}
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
              className="hb-album-slide"
              style={slideStyle(offset)}
            >
              <CroppedPhoto src={slide.src} alt={slide.alt} crop={slide.crop} draggable={false} className="h-full w-full" loading={Math.abs(offset) <= 1 ? "eager" : "lazy"} />
            </button>
          );
        })}
        {total > 1 ? (
          <>
            <Arrow dir="prev" onClick={() => go(active - 1)} />
            <Arrow dir="next" onClick={() => go(active + 1)} />
          </>
        ) : null}
      </div>
      {total > 1 ? (
        <p className="hb-album-count" aria-live="polite">
          {active + 1} / {total}
        </p>
      ) : null}
      {viewing !== null ? (
        <HbtLightbox
          slides={slides}
          index={viewing}
          title={title}
          source={root.current}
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
