"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DevicePreview, type Device } from "@/components/template-selector/DevicePreview";
import type { Album, EffectiveStatus } from "@/lib/types";
import { PreviewDeviceToggle } from "./PreviewDeviceToggle";
import { StudioGalleryBar } from "./StudioGalleryBar";

function buildIframeSrc(studioSlug: string, albumSlug: string, search: URLSearchParams): string {
  const params = new URLSearchParams();
  params.set("embed", "1");
  const template = search.get("template");
  if (template) params.set("template", template);
  const query = params.toString();
  return `/s/${encodeURIComponent(studioSlug)}/${encodeURIComponent(albumSlug)}${query ? `?${query}` : ""}`;
}

// Studio opens the public gallery in a framed preview (desktop browser or phone) like template try-out.
export function StudioAlbumPreviewShell({
  album,
  studioSlug,
  albumSlug,
  status,
}: {
  album: Album;
  studioSlug: string;
  albumSlug: string;
  status?: EffectiveStatus;
}) {
  const search = useSearchParams();
  const [device, setDevice] = useState<Device>(() => (typeof window !== "undefined" && window.innerWidth < 768 ? "mobile" : "desktop"));
  const iframeSrc = useMemo(() => buildIframeSrc(studioSlug, albumSlug, new URLSearchParams(search.toString())), [studioSlug, albumSlug, search]);

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#0f0e14] font-jakarta text-white">
      <StudioGalleryBar
        album={album}
        embedded={false}
        status={status}
        deviceToggle={<PreviewDeviceToggle device={device} onDevice={setDevice} variant="dark" />}
      />
      <div className="min-h-0 flex-1 p-3 sm:p-5">
        <DevicePreview key={device} src={iframeSrc} device={device} />
      </div>
    </div>
  );
}