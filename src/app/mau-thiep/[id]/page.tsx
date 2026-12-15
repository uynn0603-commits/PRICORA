import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InvitationView } from "@/components/invitations/InvitationView";
import { SAMPLE_PREVIEW_NOTICE } from "@/components/invitations/types";
import { DEMO_STUDIO_NAME, demoInvitation } from "@/lib/invitation-template-demo";
import { HOA_BAN_TRANG_TEMPLATE_ID } from "@/lib/hoa-ban-trang-assets";
import { isInvitationTemplateId } from "@/lib/invitation-catalog";
import { TRADITIONAL_TEMPLATE_ID } from "@/lib/invitation-content";
import { VINTAGE_BURGUNDY_TEMPLATE_ID } from "@/lib/vintage-burgundy-assets";
import { asSystem } from "@/server/db";
import { listInvitationTemplates } from "@/server/invitation-templates";

export const dynamic = "force-dynamic";

function pageBackground(templateId: string): string {
  if (templateId === "golden-letter") return "bg-[#F7F1E7]";
  if (templateId === VINTAGE_BURGUNDY_TEMPLATE_ID || templateId === HOA_BAN_TRANG_TEMPLATE_ID) return "bg-[#F6EFE4]";
  if (templateId === TRADITIONAL_TEMPLATE_ID) return "bg-[#F8F3EC]";
  return "bg-[#EFE6DA]";
}

type Params = Promise<{ id: string }>;

async function publicTemplate(id: string) {
  if (!isInvitationTemplateId(id)) return null;
  const templates = await asSystem((tx) => listInvitationTemplates(tx, true)).catch(() => []);
  return templates.find((item) => item.id === id) || null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const template = await publicTemplate(id);
  if (!template) return { title: "Không tìm thấy mẫu thiệp · PICORA" };
  return {
    title: `${template.name} · Mẫu thiệp cưới · PICORA`,
    description: template.description || `Xem thử mẫu thiệp ${template.name}.`,
  };
}

export default async function PublicInvitationSamplePage({ params }: { params: Params }) {
  const { id } = await params;
  const template = await publicTemplate(id);
  if (!template) notFound();

  const invitation = demoInvitation(template.id);

  return (
    <div className={`min-h-screen ${pageBackground(template.id)}`}>
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 bg-[#2C241C]/92 px-4 py-2.5 text-[#F6EFE4] backdrop-blur">
        <Link href="/mau-thiep" className="shrink-0 text-[13px] font-medium text-[#F6EFE4]/80 underline-offset-4 hover:text-white hover:underline">
          Tất cả mẫu
        </Link>
        <p className="min-w-0 truncate text-center text-[13px] font-semibold tracking-wide">{template.name}</p>
        <span className="w-[5.5rem] shrink-0 text-right text-[11px] uppercase tracking-[0.16em] text-[#F6EFE4]/55">PICORA</span>
      </header>
      <div className="min-h-[calc(100dvh-2.75rem)] [&_.hb-cover-shell]:min-h-[calc(100dvh-2.75rem)] [&_.vb-cover-shell]:min-h-[calc(100dvh-2.75rem)]">
        <InvitationView
          invitation={invitation}
          studioName={DEMO_STUDIO_NAME}
          photos={[]}
          shareUrl=""
          showBrand={false}
          preview
          previewNotice={SAMPLE_PREVIEW_NOTICE}
        />
      </div>
    </div>
  );
}
