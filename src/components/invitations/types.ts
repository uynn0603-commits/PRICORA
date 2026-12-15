import type { Invitation, Photo } from "@/lib/types";

export interface InvitationViewProps {
  invitation: Invitation;
  studioName: string;
  photos: Photo[];
  shareUrl: string;
  showBrand: boolean;
  preview?: boolean;
  // Platform catalog preview opens Golden Letter on the letter body, not the envelope.
  catalogPreview?: boolean;
  /** Platform template preview: điều khiển màn chờ (kéo theo modal, không reset khi đổi thiết bị). */
  entranceRevealed?: boolean;
  onEntranceReveal?: () => void;
  /** Shell template đã có nút nhạc riêng (ví dụ Hoa ban trắng → Vintage). */
  hideMusicButton?: boolean;
}
