"use client";

import { useLayoutEffect, useMemo } from "react";
import { notFound, useParams, useSearchParams } from "next/navigation";
import { toGalleryModel } from "@/components/gallery/model";
import { getTemplateComponent, getTemplateMeta } from "@/components/templates";
import { getDemoAlbum } from "@/lib/template-demos";
import { applyBrand, studioBySlug } from "@/lib/store";
import { useStore, useTitle } from "@/lib/use-store";

export default function TemplateDemoPage() {
  useStore();
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const embedded = search.get("embed") === "1";
  const branded = embedded && search.get("branded") === "1";
  const studioSlugParam = search.get("studioSlug")?.trim() || "";
  const studio = branded ? studioBySlug(studioSlugParam) : null;
  const title = search.get("title")?.trim();
  const customer = search.get("customer")?.trim();
  const occasion = search.get("occasion")?.trim();
  const shootingDate = search.get("date")?.trim();
  const studioSlug = studioSlugParam || studio?.slug || "";

  const templateName = getTemplateMeta(id).name;
  useTitle(studio ? `${templateName} · ${studio.name}` : `Giao diện ${templateName} · PICORA`);

  const model = useMemo(() => {
    const base = getDemoAlbum(id);
    if (!base) return null;
    const album = {
      ...base,
      slug: studioSlug ? `${studioSlug}-preview` : base.slug,
      name: title || base.name,
      customerName: customer || base.customerName,
      occasion: occasion || base.occasion,
      shootingDate: shootingDate || base.shootingDate,
    };
    return toGalleryModel(album, { studio });
  }, [id, studio, title, customer, occasion, shootingDate, studioSlug]);

  useLayoutEffect(() => {
    if (branded && studio) applyBrand(studio.settings);
  }, [branded, studio]);

  if (!model) notFound();

  const Template = getTemplateComponent(model.templateId);
  const banner =
    embedded ? null : (
      <div className="bg-contrast px-4 py-2 text-center font-jakarta text-xs text-contrast-fg">
        Bản demo giao diện · {getTemplateMeta(model.templateId).name} · ảnh mẫu, thương hiệu studio của bạn
      </div>
    );
  return <Template model={model} banner={banner} />;
}