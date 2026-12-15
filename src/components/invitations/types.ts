import type { Invitation, Photo } from "@/lib/types";

export const DEFAULT_PREVIEW_NOTICE = "Bản xem trước. Khách chỉ mở được thiệp sau khi xuất bản.";
export const SAMPLE_PREVIEW_NOTICE = "Bản mẫu · thông tin minh họa";

export function previewNoticeText(preview?: boolean, notice?: string): string | null {
  if (!preview) return null;
  return notice ?? DEFAULT_PREVIEW_NOTICE;
}

export interface InvitationViewProps {
  invitation: Invitation;
  studioName: string;
  photos: Photo[];
  shareUrl: string;
  showBrand: boolean;
  preview?: boolean;
  /** Override the default preview strip (public sample catalog). */
  previewNotice?: string;
  // Platform catalog preview opens Golden Letter on the letter body, not the envelope.
  catalogPreview?: boolean;
  /** Platform template preview: điều khiển màn chờ (kéo theo modal, không reset khi đổi thiết bị). */
  entranceRevealed?: boolean;
  onEntranceReveal?: () => void;
  /** Shell template đã có nút nhạc riêng (ví dụ Hoa ban trắng → Vintage). */
  hideMusicButton?: boolean;
}
