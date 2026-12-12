import { getTemplateMeta } from "@/lib/catalog";
import type { GalleryModel } from "../gallery/model";
import type { DriveAlbumTheme } from "./drive-album-themes";

function hexToRgb(hex: string): [number, number, number] | null {
  const raw = hex.replace("#", "").trim();
  if (raw.length !== 6) return null;
  const value = Number.parseInt(raw, 16);
  if (Number.isNaN(value)) return null;
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function mixHex(a: string, b: string, weight: number): string {
  const left = hexToRgb(a);
  const right = hexToRgb(b);
  if (!left || !right) return a;
  const mix = (index: number) => Math.round(left[index] + (right[index] - left[index]) * weight);
  const rgb = [0, 1, 2].map((index) => mix(index));
  return `#${rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

const FLEX_TEMPLATE_IDS = new Set([
  "album-flow",
  "masonry-gallery",
  "viet-lotus",
  "viet-ao-dai",
  "viet-tea",
  "cn-cinnabar",
  "cn-ink",
  "eu-nordic",
  "eu-classic",
  "eu-olive",
]);

export function isAlbumFlowTemplate(templateId?: string): boolean {
  return Boolean(templateId && FLEX_TEMPLATE_IDS.has(templateId));
}

/** Màu preset từ catalog + màu thương hiệu studio (nếu có). */
export function resolveAlbumFlowTheme(model: GalleryModel): DriveAlbumTheme {
  const meta = getTemplateMeta(model.templateId);
  const swatch = meta.swatch;
  const brandPrimary = model.studio?.primaryColor?.trim();
  const accent = brandPrimary || swatch.accent;
  const pageBg = swatch.bg;
  const ink = swatch.ink;
  const muted = mixHex(ink, pageBg, 0.55);
  const border = mixHex(ink, pageBg, 0.88);
  // Nền chip nhạt (tint accent trên nền trang), không dùng secondary — thường là màu đậm và làm chữ/icon khó đọc.
  const chipBg = mixHex(pageBg, accent, 0.11);
  const coverBg = mixHex(pageBg, ink, 0.94);
  const titleClass =
    model.templateId === "eu-classic" ? "font-playfair text-[32px] font-medium md:text-[38px]" : "font-semibold tracking-tight";

  return {
    id: model.templateId,
    pageBg,
    ink,
    muted,
    border,
    accent,
    headerBg: `${pageBg}f5`,
    chipBg,
    coverBg,
    fontClass: model.templateId === "eu-classic" || model.templateId === "eu-olive" ? "font-inter" : "font-jakarta",
    titleClass,
    lightbox: "light",
    region: "vietnam",
  };
}