import { HOA_BAN_TRANG_TEMPLATE_ID } from "@/lib/hoa-ban-trang-assets";
import { VINTAGE_BURGUNDY_TEMPLATE_ID } from "@/lib/vintage-burgundy-assets";

const ENTRANCE_COVER_BG: Record<string, string> = {
  [VINTAGE_BURGUNDY_TEMPLATE_ID]: "#4a0e0e",
  [HOA_BAN_TRANG_TEMPLATE_ID]: "#404A1D",
};

export function invitationHasEntrance(templateId: string): boolean {
  return templateId in ENTRANCE_COVER_BG;
}

export function entranceCoverBackground(templateId: string): string | undefined {
  return ENTRANCE_COVER_BG[templateId];
}