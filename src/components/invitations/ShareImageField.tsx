"use client";

import { useState } from "react";
import { SquareCropModal } from "@/components/invitations/SquareCropModal";
import { shareImageSrc } from "@/lib/invitation-content";
import { photoSrc } from "@/lib/media";
import { toast } from "@/lib/overlay";
import { uploadShareImage } from "@/lib/store";
import type { Photo } from "@/lib/types";
import { ui } from "@/lib/ui";

export function ShareImageField({
  photos,
  value,
  onChange,
}: {
  photos: Photo[];
  value: string;
  onChange: (key: string) => void;
}) {
  const [picking, setPicking] = useState(false);
  const [cropSrc, setCropSrc] = useState("");
  const preview = shareImageSrc(value);

  const openCrop = (photo: Photo) => {
    const src = photoSrc(photo, 1600);
    if (!src) {
      toast("Không mở được ảnh này.", "error");
      return;
    }
    setPicking(false);
    setCropSrc(src);
  };

  return (
    <div>
      <p className={ui.label}>Ảnh chia sẻ (mạng xã hội)</p>
      <p className="mb-2 text-xs text-mist">Chọn một ảnh trong album, rồi cắt theo lưới 3×3. Ảnh vuông này hiện khi gửi link Zalo / Facebook.</p>
      <div className="flex flex-wrap items-start gap-3">
        <button
          type="button"
          onClick={() => {
            if (!photos.length) {
              toast("Chọn album và ảnh trước.", "error");
              return;
            }
            setPicking((open) => !open);
          }}
          className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-xl border border-dashed border-line bg-canvas text-xs font-medium text-mist hover:border-primary/40"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Ảnh chia sẻ" className="h-full w-full object-cover" />
          ) : (
            <span className="px-2 text-center">Chọn và cắt ảnh</span>
          )}
        </button>
        <div className="flex flex-col gap-2 pt-1">
          {preview ? (
            <button type="button" className="text-sm font-semibold text-mist hover:text-ink" onClick={() => onChange("")}>
              Gỡ ảnh chia sẻ
            </button>
          ) : null}
          <button
            type="button"
            className="text-sm font-semibold text-primary"
            onClick={() => {
              if (!photos.length) {
                toast("Chọn album và ảnh trước.", "error");
                return;
              }
              setPicking(true);
            }}
          >
            {preview ? "Đổi ảnh" : "Chọn từ album"}
          </button>
        </div>
      </div>
      {picking ? (
        <div className="mt-3 rounded-xl border border-line bg-canvas p-3">
          <p className="mb-2 text-xs font-semibold text-mist">Chọn ảnh trong lưới, rồi canh khung cắt</p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {photos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => openCrop(photo)}
                className="relative aspect-square overflow-hidden rounded-lg border border-line hover:border-primary"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoSrc(photo, 400)} alt={photo.name} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <button type="button" className="mt-2 text-xs font-semibold text-mist" onClick={() => setPicking(false)}>
            Đóng
          </button>
        </div>
      ) : null}
      {cropSrc ? (
        <SquareCropModal
          src={cropSrc}
          onCancel={() => setCropSrc("")}
          onConfirm={async (blob) => {
            const file = new File([blob], "share.jpg", { type: "image/jpeg" });
            const key = await uploadShareImage(file);
            onChange(key);
            setCropSrc("");
            toast("Đã cắt ảnh chia sẻ. Nhớ Lưu nháp / Xuất bản.");
          }}
        />
      ) : null}
    </div>
  );
}
