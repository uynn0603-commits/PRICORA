"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { statusLabel } from "@/components/ui/StatusBadge";
import type { Album, EffectiveStatus } from "@/lib/types";

export const CLOSE_ALBUM_PREVIEW_MESSAGE = "picora:close-album-preview";

export function requestCloseAlbumPreview() {
  if (typeof window === "undefined" || window.parent === window) return;
  window.parent.postMessage({ type: CLOSE_ALBUM_PREVIEW_MESSAGE }, window.location.origin);
}

export function StudioGalleryBar({
  album,
  embedded,
  status,
  deviceToggle,
}: {
  album: Album;
  embedded: boolean;
  status?: EffectiveStatus;
  deviceToggle?: ReactNode;
}) {
  const preview = status && status !== "published";

  const exit = () => {
    if (embedded) {
      requestCloseAlbumPreview();
      return;
    }
    window.location.assign(`/admin/albums/${album.id}/photos`);
  };

  return (
    <div className="sticky top-0 z-40 border-b border-white/10 bg-[#191827] px-3 py-2 font-jakarta text-xs text-white sm:px-4">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:justify-between">
        <button
          type="button"
          onClick={exit}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/12 px-3 py-1.5 text-[13px] font-semibold text-white transition hover:bg-white/18"
        >
          <Icon name="x" className="h-4 w-4" />
          {embedded ? "Thoát xem trước" : "Thoát chế độ xem"}
        </button>
        <p className="max-w-xl text-center leading-relaxed text-white/85">
          {preview ? (
            <>
              Xem trước studio · Khách hiện thấy trạng thái &ldquo;{statusLabel(status)}&rdquo;.{" "}
              {!embedded ? (
                <Link href={`/admin/albums/${album.id}/share`} className="font-semibold text-white underline underline-offset-2">
                  Chỉnh quyền truy cập
                </Link>
              ) : null}
            </>
          ) : embedded ? (
            "Xem thử giao diện — chỉ tài khoản studio thấy thanh này."
          ) : (
            "Chế độ xem studio — album hiển thị như khách hàng nhìn thấy."
          )}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-end">
          {deviceToggle}
          {!embedded ? (
            <Link
              href={`/admin/albums/${album.id}/photos`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/12 px-3 py-1.5 text-[13px] font-semibold text-white transition hover:bg-white/18"
            >
              <Icon name="images" className="h-4 w-4" />
              Quản lý ảnh
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}