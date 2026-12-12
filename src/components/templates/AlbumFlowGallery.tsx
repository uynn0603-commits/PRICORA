"use client";

import type { GalleryModel } from "../gallery/model";
import { DriveAlbumView, DriveThumbnail } from "./DriveAlbumGallery";
import { resolveAlbumFlowTheme } from "./album-flow-theme";
import type { TemplateProps, TemplateRenderer } from "./types";

export function AlbumFlowGallery(props: TemplateProps) {
  const theme = resolveAlbumFlowTheme(props.model);
  return <DriveAlbumView {...props} theme={theme} />;
}

export function AlbumFlowThumbnail({ model }: { model: GalleryModel }) {
  return <DriveThumbnail model={model} theme={resolveAlbumFlowTheme(model)} />;
}

export const ALBUM_FLOW_RENDERER: TemplateRenderer = {
  Gallery: AlbumFlowGallery,
  Thumbnail: AlbumFlowThumbnail,
};