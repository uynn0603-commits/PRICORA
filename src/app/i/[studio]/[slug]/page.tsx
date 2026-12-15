import type { Metadata } from "next";
import { headers } from "next/headers";
import { photoSrc } from "@/lib/media";
import { asSystem } from "@/server/db";
import { resolveInvitation } from "@/server/invitations";
import { InvitationView } from "@/components/invitations/InvitationView";
import { invitationTemplateId } from "@/lib/invitation-catalog";
import { houseFromParam, houseLabel, HOUSES, invitationForHouse, TRADITIONAL_TEMPLATE_ID } from "@/lib/invitation-content";
import { HOA_BAN_TRANG_TEMPLATE_ID } from "@/lib/hoa-ban-trang-assets";
import { VINTAGE_BURGUNDY_TEMPLATE_ID } from "@/lib/vintage-burgundy-assets";

type Params = Promise<{ studio: string; slug: string }>;
type Search = Promise<{ nha?: string | string[] }>;

function houseOf(found: { invitation: { content: { houseMode: string } } }, nha: string | string[] | undefined) {
  if (found.invitation.content.houseMode !== "split") return null;
  return houseFromParam(Array.isArray(nha) ? nha[0] : nha);
}

async function origin(): Promise<string> {
  const list = await headers();
  const host = list.get("x-forwarded-host") || list.get("host") || "localhost:5173";
  const proto = list.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: Search }): Promise<Metadata> {
  const { studio, slug } = await params;
  const { nha } = await searchParams;
  const robots = { index: false, follow: false };
  const found = await asSystem((tx) => resolveInvitation(tx, studio, slug)).catch(() => null);
  if (!found) return { title: "Thiệp không khả dụng · PICORA", robots };
  const house = houseOf(found, nha);
  const title = `${found.invitation.groomName} & ${found.invitation.brideName}${house ? ` · ${houseLabel(house)}` : ""}`;
  const description = (found.invitation.content?.introduction || found.invitation.message).slice(0, 180) || `Thiệp cưới từ ${found.studioName}.`;
  const shareKey = found.invitation.content?.shareImageKey || "";
  const coverId = found.invitation.content?.coverImageId || "";
  const cover = (coverId && found.photos.find((photo) => photo.id === coverId)) || found.photos[0];
  const base = await origin();
  // Same-origin 200 body (not /media/file 302) so Zalo/FB can fetch the cropped square.
  const raw = shareKey ? `${base}/api/media/og-image/${shareKey}` : cover ? photoSrc(cover, 1200) : "";
  const url = raw.startsWith("/") ? `${base}${raw}` : raw;
  const images = url.startsWith("http") ? [{ url, width: shareKey ? 1200 : undefined, height: shareKey ? 1200 : undefined, alt: title }] : undefined;
  return {
    title: `${title} · ${found.studioName}`,
    description,
    robots,
    openGraph: { type: "website", title, description, siteName: found.studioName, locale: "vi_VN", images },
    twitter: images ? { card: "summary_large_image", title, description, images: [url] } : undefined,
  };
}

export default async function InvitationPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { studio, slug } = await params;
  const { nha } = await searchParams;
  const found = await asSystem((tx) => resolveInvitation(tx, studio, slug)).catch(() => null);
  if (!found) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#FBF7F2] px-6 text-center text-[#2C241C]">
        <div>
          <p className="font-playfair text-3xl">Thiệp không khả dụng</p>
          <p className="mt-3 text-sm text-[#2C241C]/60">Liên kết không đúng, hoặc studio chưa xuất bản thiệp này.</p>
        </div>
      </main>
    );
  }
  const house = houseOf(found, nha);
  const param = HOUSES.find((item) => item.id === house)?.param;
  const shareUrl = `${await origin()}/i/${found.studioSlug}/${found.invitation.slug}${param ? `?nha=${param}` : ""}`;
  const invitation = house ? invitationForHouse(found.invitation, house) : found.invitation;
  const template = invitationTemplateId(found.invitation.templateId);
  const background =
    template === "golden-letter"
      ? "bg-[#F7F1E7]"
      : template === VINTAGE_BURGUNDY_TEMPLATE_ID || template === HOA_BAN_TRANG_TEMPLATE_ID
        ? "bg-[#F6EFE4]"
        : template === TRADITIONAL_TEMPLATE_ID
          ? "bg-[#F8F3EC]"
          : "bg-[#EFE6DA]";
  return (
    <main className={`min-h-screen ${background}`}>
      <InvitationView invitation={invitation} studioName={found.studioName} photos={found.photos} shareUrl={shareUrl} showBrand={found.showBrand} />
    </main>
  );
}
