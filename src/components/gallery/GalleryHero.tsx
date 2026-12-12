import { photoSrc, variantSrcSet } from "@/lib/media";
import type { Photo } from "@/lib/types";
import { coverUrl, type GalleryModel } from "./model";

export function responsiveSet(photo: Photo | null | undefined, width: number, ratio?: number): string {
  if (!photo || photo.sessionOnly || photo.dataUrl) return "";
  if (!photo.unsplash) return variantSrcSet(photo);
  const steps = [640, 1080, 1600, 2400].filter((step) => step < width).concat(width);
  return steps.map((step) => `${photoSrc(photo, step, ratio)} ${step}w`).join(", ");
}

// Matches the `md` breakpoint templates use to switch to their phone layout.
const PHONE = "(max-width: 767px)";

export function CoverImage({
  model,
  width = 2400,
  ratio,
  fit = "cover",
  className = "",
  alt = "",
}: {
  model: GalleryModel;
  width?: number;
  /** Chỉ dùng khi `fit="cover"` — crop phía CDN. `contain` giữ nguyên tỷ lệ file gốc. */
  ratio?: number;
  fit?: "cover" | "contain";
  className?: string;
  alt?: string;
}) {
  const cropRatio = fit === "cover" ? ratio : undefined;
  const src = coverUrl(model, width, cropRatio);
  if (!src) return <div className={`${className} bg-black/10`} />;
  const set = responsiveSet(model.coverPhoto, width, cropRatio);
  const mobile = model.mobileCoverPhoto;
  // Ảnh bìa điện thoại riêng vẫn crop 3:4; không có thì dùng bìa chính nguyên tỷ lệ.
  const mobileCrop = fit === "cover" ? 3 / 4 : undefined;
  const mobileSet = mobile ? responsiveSet(mobile, 1200, mobileCrop) || photoSrc(mobile, 1200, mobileCrop) : "";
  const objectClass =
    fit === "contain" ? "object-contain object-center" : `object-cover ${ratio ? "object-[center_20%]" : "object-center"}`;
  return (
    <picture>
      {mobileSet ? <source media={PHONE} srcSet={mobileSet} sizes="100vw" /> : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        srcSet={set || undefined}
        sizes={set ? "100vw" : undefined}
        alt={alt}
        fetchPriority="high"
        decoding="async"
        className={`${className} ${objectClass}`}
      />
    </picture>
  );
}
