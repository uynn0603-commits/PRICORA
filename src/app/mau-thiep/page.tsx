import type { Metadata } from "next";
import Link from "next/link";
import { TemplateFace } from "@/components/invitations/TemplateFaces";
import { codeTemplateCards } from "@/lib/invitation-catalog";
import { asSystem } from "@/server/db";
import { listInvitationTemplates } from "@/server/invitation-templates";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mẫu thiệp cưới · PICORA",
  description: "Xem thử các mẫu thiệp mời cưới của PICORA và chọn thiết kế cho ngày cưới của bạn.",
};

export default async function PublicInvitationCatalogPage() {
  const templates = await asSystem((tx) => listInvitationTemplates(tx, true)).catch(() => codeTemplateCards().filter((card) => card.enabled));

  return (
    <main className="min-h-screen bg-[#F6EFE4] text-[#2C241C]">
      <header className="mx-auto max-w-5xl px-5 pb-6 pt-12 text-center">
        <p className="text-[11px] font-semibold tracking-[0.32em] text-[#8A734C]">PICORA</p>
        <h1 className="mt-3 font-playfair text-[28px] tracking-tight sm:text-[34px]">Mẫu thiệp cưới</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#2C241C]/70">
          Bấm vào một mẫu để xem thiệp thử đầy đủ. Studio sẽ làm thiệp thật theo mẫu bạn chọn.
        </p>
      </header>

      {templates.length ? null : <p className="px-5 pb-16 text-center text-sm text-[#2C241C]/55">Chưa có mẫu thiệp nào đang mở.</p>}

      <ul className="mx-auto grid w-fit max-w-full grid-cols-1 justify-items-center gap-x-6 gap-y-8 px-5 pb-20 min-[420px]:grid-cols-2 min-[420px]:justify-items-start sm:grid-cols-3">
        {templates.map((template) => (
          <li key={template.id} className="w-[168px] sm:w-[200px]">
            <Link href={`/mau-thiep/${template.id}`} className="group block" aria-label={`Xem mẫu ${template.name}`}>
              <div className="relative aspect-[3/5] overflow-hidden rounded-[22px] bg-white shadow-[0_16px_40px_rgba(44,36,28,0.16)] transition duration-200 group-hover:-translate-y-1">
                {template.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={template.coverUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <TemplateFace id={template.id} />
                )}
                {template.featured ? (
                  <span className="absolute right-2.5 top-2.5 z-10 rounded-full bg-[#7B61FF] px-2 py-0.5 text-[11px] font-semibold leading-4 text-white">Hot</span>
                ) : null}
              </div>
              <p className="mt-3 text-center font-playfair text-[17px] leading-tight">{template.name}</p>
              <p className="mt-1 text-center text-[12px] tracking-wide text-[#2C241C]/55">{template.tagline}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
