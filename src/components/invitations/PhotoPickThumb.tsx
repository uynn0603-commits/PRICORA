"use client";

import { CroppedPhoto } from "@/components/invitations/CroppedPhoto";
import { Icon } from "@/components/ui/Icon";
import { photoSrc } from "@/lib/media";
import { confirmDelete, openMenu } from "@/lib/overlay";
import type { PhotoCrop } from "@/lib/invitation-content";
import type { Photo } from "@/lib/types";

export function PhotoPickThumb({
  photo,
  selected,
  order,
  crop,
  onToggle,
  onCrop,
  onClearCrop,
}: {
  photo: Photo;
  selected: boolean;
  order?: number;
  crop?: PhotoCrop | null;
  onToggle: () => void;
  onCrop: () => void;
  onClearCrop: () => void;
}) {
  return (
    <div className={`relative overflow-hidden rounded-xl border ${selected ? "border-primary ring-2 ring-primary/30" : "border-line"}`}>
      <button type="button" onClick={onToggle} className="relative aspect-[3/4] w-full overflow-hidden" aria-pressed={selected}>
        <CroppedPhoto src={photoSrc(photo, 400)} alt={photo.name} crop={crop} className="h-full w-full" />
        {order != null && order >= 0 ? (
          <span className="absolute left-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-primary text-xs font-semibold text-white">{order + 1}</span>
        ) : null}
        {crop ? (
          <span className="absolute bottom-1.5 left-1.5 rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow-sm">
            Đã cắt
          </span>
        ) : null}
      </button>
      <button
        type="button"
        aria-label="Tùy chọn ảnh"
        className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-black/55 text-white hover:bg-black/75"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          openMenu(event.currentTarget, [
            { label: crop ? "Cắt lại" : "Cắt ảnh", icon: "expand", onClick: onCrop },
            ...(crop
              ? [
                  {
                    label: "Gỡ cắt",
                    icon: "x",
                    danger: true,
                    onClick: () => {
                      void (async () => {
                        const ok = await confirmDelete({
                          title: "Gỡ vùng cắt ảnh?",
                          message: "Ảnh sẽ hiển thị lại toàn khung gốc trên thiệp.",
                          confirmText: "Gỡ cắt",
                        });
                        if (ok) onClearCrop();
                      })();
                    },
                  },
                ]
              : []),
          ]);
        }}
      >
        <Icon name="more-vertical" className="h-4 w-4" />
      </button>
    </div>
  );
}
