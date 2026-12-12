import { photoSrc } from "@/lib/media";
import { currentStudio, galleryPath } from "@/lib/store";
import type { Album } from "@/lib/types";

/** In-admin iframe preview of a template demo with studio brand + optional draft labels. */
export function templateDemoSrc(
  templateId: string,
  draft?: { title?: string; customer?: string; occasion?: string; shootingDate?: string },
): string {
  const params = new URLSearchParams({ embed: "1", branded: "1" });
  if (draft?.title?.trim()) params.set("title", draft.title.trim());
  if (draft?.customer?.trim()) params.set("customer", draft.customer.trim());
  if (draft?.occasion?.trim()) params.set("occasion", draft.occasion.trim());
  if (draft?.shootingDate?.trim()) params.set("date", draft.shootingDate.trim());
  const studio = currentStudio();
  if (studio?.slug) params.set("studioSlug", studio.slug);
  return `/templates/${templateId}/demo?${params}`;
}

// Previews use the album's own photos once it has any; until then a branded demo stands in.
export function previewSrc(album: Album | null | undefined, templateId: string): string {
  const hasPhotos = album?.photos.some((photo) => photoSrc(photo));
  if (album && hasPhotos) return `${galleryPath(album)}?template=${templateId}&embed=1`;
  return templateDemoSrc(templateId, {
    title: album?.name,
    customer: album?.customerName,
    occasion: album?.occasion,
    shootingDate: album?.shootingDate,
  });
}
