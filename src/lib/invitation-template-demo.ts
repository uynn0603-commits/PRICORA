import { emptyContent, TRADITIONAL_TEMPLATE_ID } from "@/lib/invitation-content";
import { HOA_BAN_TRANG_TEMPLATE_ID } from "@/lib/hoa-ban-trang-assets";
import { VINTAGE_BURGUNDY_TEMPLATE_ID } from "@/lib/vintage-burgundy-assets";
import type { Invitation } from "@/lib/types";

export const DEMO_STUDIO_NAME = "PICORA Studio";

/** Sample guest-facing invitation used when the platform previews a built-in template. */
export function demoInvitation(templateId: string): Invitation {
  const groomName = "Minh Anh";
  const brideName = "Thùy Linh";
  const weddingDate = "2026-12-20";
  const brideFamily = {
    fatherName: "Lê Văn Bình",
    motherName: "Phạm Thị Mai",
    familyAddress: "456 Đường Sen, Quận 3, TP.HCM",
    hometown: "Bến Tre",
    familyImageId: "",
    giftMode: "vietqr" as const,
    bankId: "TCB",
    bankAccount: "9988776655",
    bankHolder: "LE THUY LINH",
    bankQrKey: "",
  };
  const groomFamily = {
    fatherName: "Nguyễn Văn An",
    motherName: "Trần Thị Hoa",
    familyAddress: "123 Đường Hoa, Quận 1, TP.HCM",
    hometown: "Đồng Nai",
    familyImageId: "",
    giftMode: "vietqr" as const,
    bankId: "VCB",
    bankAccount: "1023456789",
    bankHolder: "NGUYEN MINH ANH",
    bankQrKey: "",
  };
  const content =
    templateId === TRADITIONAL_TEMPLATE_ID || templateId === VINTAGE_BURGUNDY_TEMPLATE_ID || templateId === HOA_BAN_TRANG_TEMPLATE_ID
      ? {
          ...emptyContent(),
          invitationTitle: "Thiệp cưới Minh Anh & Thùy Linh",
          introduction: "Hai trái tim gặp nhau giữa muôn vàn nhịp sống. Chúng tôi trân trọng kính mời quý khách đến dự lễ thành hôn.",
          brideFamily,
          groomFamily,
          events: [
            {
              id: "evt_demo",
              name: "Lễ thành hôn",
              type: "ceremony",
              date: weddingDate,
              startTime: "11:00",
              venueName: "Nhà hàng Hạnh Phúc",
              venueAddress: "123 Đường Hoa, Quận 1, TP.HCM",
              mapUrl: "https://maps.google.com/",
              imageId: "",
            },
          ],
          invitationMessage: "Trân trọng kính mời quý khách đến dự buổi lễ thành hôn và chung vui cùng gia đình chúng tôi.",
          invitationFrom: "Gia đình nhà trai & nhà gái",
          closingMessage: "Sự hiện diện và lời chúc phúc của quý khách là niềm vinh hạnh cho gia đình chúng tôi.",
          countdownEnabled: true,
          calendarEnabled: true,
          calendarHighlightDate: weddingDate,
        }
      : { ...emptyContent(), brideFamily, groomFamily };

  return {
    id: "inv_demo",
    studioId: "",
    albumId: "",
    slug: "mau-thiep",
    status: "published",
    templateId,
    groomName,
    brideName,
    groomParents: "Ông Nguyễn Văn An · Bà Trần Thị Hoa",
    brideParents: "Ông Lê Văn Bình · Bà Phạm Thị Mai",
    weddingDate,
    weddingTime: "11:00",
    venue: "Nhà hàng Hạnh Phúc",
    address: "123 Đường Hoa, Quận 1, TP.HCM",
    mapUrl: "https://maps.google.com/",
    message: "Trân trọng kính mời quý khách đến dự lễ thành hôn.",
    thankYou: "Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi.",
    musicUrl: "",
    photoIds: [],
    content,
    fillToken: "",
    fillChanges: [],
    customerUpdatedAt: "",
    fillSeenAt: "",
    createdAt: "",
    updatedAt: "",
  };
}