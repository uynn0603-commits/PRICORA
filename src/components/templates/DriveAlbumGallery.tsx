"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { photoSrc } from "@/lib/media";
import { GalleryRoot, ScrollLink } from "../gallery/GalleryActions";
import { GalleryFooter } from "../gallery/GalleryFooter";
import { Frame } from "../gallery/GalleryGrid";
import { albumMeta, DownloadAllButton } from "../gallery/GalleryHeader";
import { CoverImage } from "../gallery/GalleryHero";
import type { GalleryModel } from "../gallery/model";
import { Icon } from "../ui/Icon";
import { StudioLockup } from "../ui/Logo";
import type { DriveAlbumTheme } from "./drive-album-themes";
import type { TemplateProps, TemplateRenderer } from "./types";

const BATCH = 36;

const HOVER = (
  <span className="pointer-events-none absolute inset-0 flex items-end justify-end bg-black/0 p-2 opacity-0 transition duration-200 group-hover:bg-black/10 group-hover:opacity-100">
    <span className="grid h-7 w-7 place-items-center rounded-full bg-white/95 text-[#202124] shadow-sm">
      <Icon name="expand" className="h-3.5 w-3.5" />
    </span>
  </span>
);

function MasonryRevealTile({
  index,
  motion,
  children,
}: {
  index: number;
  motion: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(!motion);

  useEffect(() => {
    if (!motion) return;
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setVisible(true);
        observer.disconnect();
      },
      { rootMargin: "48px 0px", threshold: 0.06 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [motion]);

  return (
    <figure
      ref={ref}
      className={`album-masonry-tile${visible ? " is-visible" : ""}`}
      style={motion && visible ? { transitionDelay: `${(index % 8) * 40}ms` } : undefined}
    >
      {children}
    </figure>
  );
}

function MasonryPhotoWall({ model, tileBg }: { model: GalleryModel; tileBg: string }) {
  const [rendered, setRendered] = useState(BATCH);
  const [motion, setMotion] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const total = model.photos.length;

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)");
    const apply = () => setMotion(mobile.matches);
    apply();
    mobile.addEventListener("change", apply);
    return () => mobile.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const node = sentinel.current;
    if (!node || total <= BATCH) return;
    let count = BATCH;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        count += BATCH;
        setRendered(count);
        if (count >= total) observer.disconnect();
      },
      { rootMargin: "1000px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [total]);

  const slice = model.photos.slice(0, Math.min(rendered, total));

  return (
    <>
      <div className="masonry-grid">
        {slice.map((photo, index) => (
          <MasonryRevealTile key={photo.id} index={index} motion={motion}>
            <div className="overflow-hidden rounded-lg" style={{ background: tileBg }}>
              <Frame
                index={index}
                width={800}
                sizes="(min-width: 1200px) 25vw, (min-width: 768px) 33vw, (min-width: 540px) 50vw, 100vw"
                className="rounded-lg"
                imgClass="transition duration-500 group-hover:scale-[1.02]"
                overlay={HOVER}
              />
            </div>
          </MasonryRevealTile>
        ))}
      </div>
      <div ref={sentinel} className="h-px" aria-hidden />
    </>
  );
}

export function DriveAlbumView({ model, banner, theme }: TemplateProps & { theme: DriveAlbumTheme }) {
  const meta = albumMeta(model);
  const style = {
    "--da-bg": theme.pageBg,
    "--da-ink": theme.ink,
    "--da-muted": theme.muted,
    "--da-border": theme.border,
    "--da-accent": theme.accent,
    "--da-header": theme.headerBg,
    "--da-chip": theme.chipBg,
    "--da-cover": theme.coverBg,
  } as CSSProperties;

  const btn =
    "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--da-accent)] px-4 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--da-accent)]";

  const Chip = ({ children }: { children: ReactNode }) => (
    <span
      className="inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium"
      style={{ background: theme.chipBg, color: theme.muted, borderColor: theme.border }}
    >
      {children}
    </span>
  );

  return (
    <GalleryRoot model={model} lightbox={theme.lightbox} pageBg={theme.pageBg} className={`${theme.fontClass} min-h-screen`}>
      <div className="w-full min-w-0 overflow-x-clip" style={style}>
      {banner}
      <header className="sticky top-0 z-30 border-b backdrop-blur" style={{ borderColor: theme.border, background: theme.headerBg }}>
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-2 px-3 sm:gap-3 md:h-16 md:px-6">
          <ScrollLink to="top" className="shrink-0" label="Lên đầu trang">
            <StudioLockup studio={model.studio} size={26} compact mono />
          </ScrollLink>
          <span className="hidden h-5 w-px sm:block" style={{ background: theme.border }} />
          <div className="hidden min-w-0 flex-1 sm:block">
            <p className="truncate text-sm font-semibold" style={{ color: theme.ink }}>
              {model.title}
            </p>
            <p className="truncate text-xs" style={{ color: theme.muted }}>
              {[meta.showCustomer ? model.customerName : "", meta.date].filter(Boolean).join(" · ")}
            </p>
          </div>
          <span className="flex-1 sm:hidden" />
          <DownloadAllButton className={btn} label="Tải tất cả" short="Tải về" />
        </div>
      </header>

      <section className="mx-auto max-w-[1600px] px-3 pt-4 md:px-6 md:pt-6">
        <div className="flex w-full justify-center overflow-hidden rounded-xl md:rounded-2xl" style={{ background: theme.coverBg }}>
          <CoverImage
            model={model}
            width={2000}
            fit="contain"
            className="block max-h-[min(72vh,560px)] w-full opacity-[0.92]"
          />
        </div>
        <div className="flex flex-col gap-4 py-5 md:flex-row md:items-end md:justify-between md:py-7">
          <div className="min-w-0 w-full max-w-2xl">
            {model.occasionLabel ? (
              <p className="text-sm font-semibold" style={{ color: theme.accent }}>
                {model.occasionLabel}
              </p>
            ) : null}
            <h1 className={`mt-1 text-[22px] leading-tight sm:text-[26px] md:text-[34px] ${theme.titleClass}`} style={{ color: theme.ink }}>
              {model.title}
            </h1>
            {model.description ? (
              <p className="mt-2 text-[15px] leading-relaxed" style={{ color: theme.muted }}>
                {model.description}
              </p>
            ) : null}
          </div>
          <div className="flex w-full min-w-0 flex-wrap gap-2 md:w-auto md:shrink-0">
            <Chip>
              <Icon name="images" className="h-3.5 w-3.5 shrink-0 text-[var(--da-accent)]" aria-hidden /> {meta.count}
            </Chip>
            <Chip>
              <Icon name="calendar" className="h-3.5 w-3.5 shrink-0 text-[var(--da-accent)]" aria-hidden /> {meta.date}
            </Chip>
          </div>
        </div>
      </section>

      <section id="gallery" className="mx-auto max-w-[1600px] scroll-mt-16 px-3 pb-14 md:px-6">
        {model.photos.length ? (
          <MasonryPhotoWall model={model} tileBg={theme.coverBg} />
        ) : (
          <div className="rounded-xl border border-dashed py-16 text-center text-sm" style={{ borderColor: theme.border, color: theme.muted }}>
            Ảnh sẽ hiển thị tại đây.
          </div>
        )}
      </section>
      <GalleryFooter tone="light" studio={model.studio} />
      </div>
    </GalleryRoot>
  );
}

export function DriveThumbnail({ model, theme }: { model: GalleryModel; theme: DriveAlbumTheme }) {
  const indices = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <div className="flex h-full flex-col" style={{ background: theme.pageBg, color: theme.ink }}>
      <div className="flex items-center justify-between border-b px-2 py-1" style={{ borderColor: theme.border }}>
        <span className="text-[5px] font-bold uppercase tracking-widest opacity-70">Album</span>
        <span className="rounded-full px-1.5 py-0.5 text-[5px] font-semibold text-white" style={{ background: theme.accent }}>
          Tải
        </span>
      </div>
      <div className="px-1.5 pt-1">
        <img src={photoSrc(model.coverPhoto, 400, 2.4)} alt="" className="aspect-[2.4/1] w-full rounded object-cover" />
      </div>
      <p className="truncate px-2 py-1 text-[8px] font-semibold">{model.title}</p>
      <div className="columns-3 gap-0.5 overflow-hidden p-1.5 pt-0">
        {indices.map((index) => {
          const photo = model.photos[index];
          if (!photo) return <span key={index} className="mb-0.5 block aspect-square rounded-sm" style={{ background: theme.coverBg }} />;
          return (
            <img
              key={photo.id}
              src={photoSrc(photo, 140)}
              alt=""
              className="mb-0.5 w-full rounded-sm object-cover"
              style={{ aspectRatio: `${photo.w || 4}/${photo.h || 3}` }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function createDriveAlbumGallery(theme: DriveAlbumTheme): TemplateRenderer {
  function Gallery(props: TemplateProps) {
    return <DriveAlbumView {...props} theme={theme} />;
  }
  function Thumbnail({ model }: { model: GalleryModel }) {
    return <DriveThumbnail model={model} theme={theme} />;
  }
  return { Gallery, Thumbnail };
}