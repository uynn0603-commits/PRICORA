"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { TemplateFace } from "@/components/invitations/TemplateFaces";
import { loadStudioTemplates, studioTemplateList } from "@/lib/store";
import { useStore, useTitle } from "@/lib/use-store";

function nextHref(templateId: string, album: string, edit: string): string {
  if (edit) return `/admin/invitations/${encodeURIComponent(edit)}?template=${encodeURIComponent(templateId)}`;
  const query = new URLSearchParams({ template: templateId });
  if (album) query.set("album", album);
  return `/admin/invitations/create?${query}`;
}

export default function ChooseInvitationTemplatePage() {
  useStore();
  useTitle("Chọn mẫu thiệp · PICORA");
  const search = useSearchParams();
  const album = search.get("album") || "";
  const edit = search.get("edit") || "";
  const templates = studioTemplateList().filter((item) => item.enabled);

  useEffect(() => {
    void loadStudioTemplates();
  }, []);

  return (
    <div className="-mx-4 -my-6 min-h-[calc(100dvh-4rem)] bg-[#111111] px-4 py-8 text-white md:-mx-6 md:px-6 xl:-mx-8 xl:-my-8 xl:px-8">
      <div className="mx-auto max-w-6xl text-center">
        <h1 className="text-[26px] font-semibold tracking-tight md:text-[32px]">Mẫu thiệp mời đám cưới</h1>
        <p className="mt-2 text-sm text-white/70">Chọn một mẫu có sẵn, rồi nhập thông tin khách.</p>
        <p className="text-sm text-white/55">Có thể đổi mẫu bất cứ lúc nào khi đang sửa thiệp.</p>
        <Link href="/admin/invitations" className="mt-3 inline-flex text-sm text-white/50 underline-offset-4 hover:text-white hover:underline">
          Về danh sách thiệp
        </Link>
      </div>
      {templates.length ? null : <p className="mt-10 text-center text-sm text-white/60">Chưa có mẫu thiệp nào đang mở.</p>}
      <div className="mx-auto mt-8 flex max-w-6xl flex-wrap justify-center gap-4">
        {templates.map((meta) => (
          <Link
            key={meta.id}
            href={nextHref(meta.id, album, edit)}
            aria-label={`Dùng mẫu ${meta.name}`}
            className="relative block aspect-[3/5] w-[168px] overflow-hidden rounded-[22px] bg-white shadow-[0_16px_40px_rgba(0,0,0,0.35)] transition duration-200 hover:-translate-y-1 sm:w-[200px]"
          >
            {meta.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={meta.coverUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <TemplateFace id={meta.id} />
            )}
            {meta.featured ? (
              <span className="absolute right-2.5 top-2.5 z-10 rounded-full bg-[#7B61FF] px-2 py-0.5 text-[11px] font-semibold leading-4 text-white">Hot</span>
            ) : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
