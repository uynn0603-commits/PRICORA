import { invitationTemplateId } from "@/lib/invitation-catalog";
import { TRADITIONAL_TEMPLATE_ID } from "@/lib/invitation-content";
import { HOA_BAN_TRANG_TEMPLATE_ID } from "@/lib/hoa-ban-trang-assets";
import { VINTAGE_BURGUNDY_TEMPLATE_ID } from "@/lib/vintage-burgundy-assets";
import { GoldenLetter } from "./GoldenLetter";
import { HoaBanTrang } from "./HoaBanTrang";
import { InvitationCard } from "./InvitationCard";
import { TraditionalWedding } from "./TraditionalWedding";
import { VintageBurgundy } from "./VintageBurgundy";
import type { InvitationViewProps } from "./types";

export function InvitationView(props: InvitationViewProps) {
  const template = invitationTemplateId(props.invitation.templateId);
  if (template === TRADITIONAL_TEMPLATE_ID) return <TraditionalWedding {...props} />;
  if (template === "golden-letter") return <GoldenLetter {...props} />;
  if (template === VINTAGE_BURGUNDY_TEMPLATE_ID) return <VintageBurgundy {...props} />;
  if (template === HOA_BAN_TRANG_TEMPLATE_ID) return <HoaBanTrang {...props} />;
  return <InvitationCard {...props} />;
}
