import { photoCropImgStyle, type PhotoCrop } from "@/lib/invitation-content";

export function CroppedPhoto({
  src,
  alt,
  crop,
  className = "",
  loading,
  draggable = false,
}: {
  src: string;
  alt: string;
  crop?: PhotoCrop | null;
  className?: string;
  loading?: "eager" | "lazy";
  draggable?: boolean;
}) {
  if (!crop) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={`${className} object-cover object-center`} loading={loading} draggable={draggable} />
    );
  }
  return (
    <span className={`overflow-hidden ${className.includes("absolute") ? "" : "relative"} block ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        draggable={draggable}
        loading={loading}
        className="absolute max-w-none"
        style={photoCropImgStyle(crop)}
      />
    </span>
  );
}
