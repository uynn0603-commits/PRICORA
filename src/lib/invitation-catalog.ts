// Invitation designs. Separate from the album gallery catalog so a new thiệp
// never changes how photo albums render. Add a template by listing it here and
// registering its component in components/invitations/InvitationView.tsx.

export const DEFAULT_INVITATION_TEMPLATE_ID = "classic";

export interface InvitationTemplateMeta {
  id: string;
  name: string;
  tagline: string;
  description: string;
  swatch: { bg: string; ink: string; accent: string };
  featured?: boolean;
}

export const INVITATION_TEMPLATES: InvitationTemplateMeta[] = [
  {
    id: "classic",
    name: "Classic Ivory",
    tagline: "Thiệp ngà cổ điển",
    description: "Ảnh lớn, cánh hoa rơi và lịch ngày cưới.",
    swatch: { bg: "#FBF7F2", ink: "#2C241C", accent: "#9A7B4F" },
  },
  {
    id: "golden-letter",
    name: "Golden Letter",
    tagline: "A Love Letter From Two Hearts",
    description: "Mở phong bì vàng, rồi đọc thiệp như một bức thư tình tối giản.",
    swatch: { bg: "#F7F1E7", ink: "#49382D", accent: "#B99A62" },
  },
  {
    id: "traditional-wedding",
    name: "Traditional Wedding",
    tagline: "Thiệp truyền thống",
    description: "Nền kem, đỏ đô, lịch ngày cưới, hai gia đình và chỉ đường.",
    swatch: { bg: "#F7F1E8", ink: "#3A241C", accent: "#8C1D2C" },
    featured: true,
  },
  {
    id: "vintage-burgundy",
    name: "Vintage Burgundy",
    tagline: "Luxury Wedding",
    description: "Nền burgundy, bìa thiệp nổi với hoa hai bên và mở vào nội dung ngà vintage.",
    swatch: { bg: "#F6EFE4", ink: "#4D1417", accent: "#B99A62" },
    featured: true,
  },
  {
    id: "hoa-ban-trang",
    name: "Hoa ban trắng",
    tagline: "White Jasmine",
    description: "Nền xanh olive, thiệp kem với hoa ban hai góc và màn chờ Thân Mời.",
    swatch: { bg: "#F6EFE4", ink: "#3D4535", accent: "#5A6849" },
    featured: true,
  },
];

export function isInvitationTemplateId(id?: string): boolean {
  return INVITATION_TEMPLATES.some((item) => item.id === id);
}

export function invitationTemplateId(id?: string): string {
  return isInvitationTemplateId(id) ? id! : DEFAULT_INVITATION_TEMPLATE_ID;
}

export function getInvitationTemplate(id?: string): InvitationTemplateMeta {
  const resolved = invitationTemplateId(id);
  return INVITATION_TEMPLATES.find((item) => item.id === resolved) || INVITATION_TEMPLATES[0];
}

// What the studio gallery and the platform screen share. Cover and visibility
// come from the database; the swatch stays with the built-in design.
export interface InvitationTemplateCard {
  id: string;
  name: string;
  tagline: string;
  description: string;
  featured: boolean;
  enabled: boolean;
  sortOrder: number;
  coverUrl: string;
  swatch: InvitationTemplateMeta["swatch"];
}

const BUILTIN_COVERS: Partial<Record<string, string>> = {
  "vintage-burgundy": "/invitations/mau-1/envelope-cover.webp",
  "hoa-ban-trang": "/invitations/mau-2/jasmine_white.webp",
};

export function codeTemplateCards(): InvitationTemplateCard[] {
  return INVITATION_TEMPLATES.map((meta, index) => ({
    id: meta.id,
    name: meta.name,
    tagline: meta.tagline,
    description: meta.description,
    featured: Boolean(meta.featured),
    enabled: true,
    sortOrder: index,
    coverUrl: BUILTIN_COVERS[meta.id] || "",
    swatch: meta.swatch,
  }));
}
