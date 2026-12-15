"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { cloneElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { InvitationView } from "@/components/invitations/InvitationView";
import type { InvitationViewProps } from "@/components/invitations/types";
import { StudioHouseFields } from "@/components/invitations/HouseFillCard";
import { MusicUploadField } from "@/components/invitations/MusicUploadField";
import { PhotoCropModal } from "@/components/invitations/PhotoCropModal";
import { PhotoPickThumb } from "@/components/invitations/PhotoPickThumb";
import { ShareImageField } from "@/components/invitations/ShareImageField";
import { TraditionalForm } from "@/components/invitations/TraditionalForm";
import { PageHeader, SelectField, TextArea, TextField } from "@/components/ui/fields";
import { Icon } from "@/components/ui/Icon";
import { copyText } from "@/lib/clipboard";
import { cn, formDirty } from "@/lib/format";
import { applyTraditionalMirror, contentFromLegacy, contentPhotoIds, emptyContent, fieldErrors, HOUSES, invitationForHouse, isBlankContent, normalizeContent, TRADITIONAL_TEMPLATE_ID, type House, type HouseMode, type InvitationDraft, type PhotoCrop } from "@/lib/invitation-content";
import { applyFillToDraft, fillFromInvitation, pendingFillKeys } from "@/lib/invitation-fill";
import { photoSrc } from "@/lib/media";
import { toast } from "@/lib/overlay";
import { getInvitationTemplate, isInvitationTemplateId } from "@/lib/invitation-catalog";
import { currentStudio, getAlbum, getAlbums, getPlan, invitationFillUrl, invitationList, invitationPath, invitationUrl, invitationsLoaded, loadInvitations, loadStudioTemplates, saveInvitation, studioTemplateList } from "@/lib/store";
import type { InvitationStatus } from "@/lib/types";
import { ui } from "@/lib/ui";
import { entranceCoverBackground, invitationHasEntrance } from "@/lib/invitation-entrance";
import { HOA_BAN_TRANG_TEMPLATE_ID } from "@/lib/hoa-ban-trang-assets";
import { useStore, useTitle } from "@/lib/use-store";

const EMPTY: InvitationDraft = {
  albumId: "",
  status: "draft",
  templateId: TRADITIONAL_TEMPLATE_ID,
  groomName: "",
  brideName: "",
  groomParents: "",
  brideParents: "",
  weddingDate: "",
  weddingTime: "",
  venue: "",
  address: "",
  mapUrl: "",
  message: "Trân trọng kính mời bạn đến chung vui cùng gia đình chúng tôi trong ngày thành hôn.",
  thankYou: "Sự hiện diện của bạn là món quà ý nghĩa nhất đối với chúng tôi.",
  musicUrl: "",
  photoIds: [],
  content: emptyContent(),
};

function splitCouple(value: string): [string, string] {
  const parts = value.split(/\s+(?:&|và)\s+/i);
  return parts.length === 2 ? [parts[0].trim(), parts[1].trim()] : ["", ""];
}

function GuestMark({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <div className={on ? "rounded-xl ring-2 ring-amber-400/80 ring-offset-2 ring-offset-surface" : ""}>
      {children}
      {on ? <p className="mt-1 text-xs font-semibold text-amber-800">Khách vừa sửa</p> : null}
    </div>
  );
}

type PreviewDevice = "phone" | "tablet" | "desktop";

const PREVIEW_DEVICES: Array<{ id: PreviewDevice; label: string; icon: string; maxWidth: number | null }> = [
  { id: "phone", label: "Điện thoại", icon: "smartphone", maxWidth: 390 },
  { id: "tablet", label: "Máy tính bảng", icon: "layout-grid", maxWidth: 768 },
  { id: "desktop", label: "Máy tính", icon: "monitor", maxWidth: null },
];

function InvitationPreviewModal({
  templateId,
  onClose,
  children,
}: {
  templateId: string;
  onClose: () => void;
  children: ReactElement<InvitationViewProps>;
}) {
  const [device, setDevice] = useState<PreviewDevice>("phone");
  const [entranceRevealed, setEntranceRevealed] = useState(false);
  const onCloseRef = useRef(onClose);
  const frame = PREVIEW_DEVICES.find((item) => item.id === device) || PREVIEW_DEVICES[0];
  const hasEntrance = invitationHasEntrance(templateId);
  const coverOpen = hasEntrance && !entranceRevealed;
  const coverBg = entranceCoverBackground(templateId) || "#4a0e0e";
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, []);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invitation-preview-title"
      className="fixed inset-0 z-[70] flex flex-col bg-canvas text-ink"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <header className="shrink-0 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur sm:px-5">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3">
          <h2 id="invitation-preview-title" className="text-sm font-semibold sm:text-base">
            Xem trước thiết kế
          </h2>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {hasEntrance && entranceRevealed ? (
              <button type="button" onClick={() => setEntranceRevealed(false)} className="rounded-full px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-line hover:bg-canvas">
                Màn chờ
              </button>
            ) : null}
            <div className="flex rounded-lg border border-line bg-canvas p-0.5" role="group" aria-label="Kích thước màn hình">
              {PREVIEW_DEVICES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDevice(item.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition sm:px-3",
                    device === item.id ? "bg-surface text-ink shadow-sm" : "text-mist hover:text-ink",
                  )}
                  aria-pressed={device === item.id}
                >
                  <Icon name={item.icon} className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              ))}
            </div>
            <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-mist hover:bg-canvas hover:text-ink" aria-label="Đóng xem trước">
              <Icon name="x" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>
      <main
        className={cn(
          "min-h-0 flex-1",
          coverOpen ? "overflow-hidden" : "overflow-y-auto bg-[#b3b0ab] [background-image:radial-gradient(circle_at_1px_1px,rgba(0,0,0,0.07)_1px,transparent_0)] [background-size:20px_20px]",
        )}
        style={coverOpen ? { backgroundColor: coverBg } : undefined}
      >
        <div
          className={cn("mx-auto min-h-full w-full transition-[max-width] duration-300 ease-out", coverOpen && "flex h-full flex-col")}
          style={{
            maxWidth: coverOpen && !frame.maxWidth ? "100%" : frame.maxWidth ? `${frame.maxWidth}px` : "1280px",
          }}
        >
          {cloneElement(children, hasEntrance ? { entranceRevealed, onEntranceReveal: () => setEntranceRevealed(true) } : undefined)}
        </div>
      </main>
    </div>,
    document.body,
  );
}

export default function InvitationEditorPage() {
  useStore();
  const params = useParams<{ id?: string }>();
  const id = params.id || "";
  const creating = !id;
  const router = useRouter();
  const search = useSearchParams();
  const presetAlbum = search.get("album") || "";
  const templateQuery = search.get("template") || "";
  const chosenTemplate = isInvitationTemplateId(templateQuery) ? templateQuery : "";
  const [form, setForm] = useState(EMPTY);
  const [original, setOriginal] = useState<InvitationDraft | null>(null);
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [croppingId, setCroppingId] = useState("");
  const [preview, setPreview] = useState(false);
  const [previewHouse, setPreviewHouse] = useState<House>("groom");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dirtyRef = useRef(false);

  const adopt = (next: InvitationDraft) => {
    setForm(next);
    setOriginal(next);
  };

  useEffect(() => {
    void loadInvitations().then(() => setReady(true));
    void loadStudioTemplates();
    const refresh = () => { void loadInvitations(); };
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);

  useEffect(() => {
    if (!creating || chosenTemplate) return;
    const query = presetAlbum ? `?album=${encodeURIComponent(presetAlbum)}` : "";
    router.replace(`/admin/invitations/new${query}`);
  }, [creating, chosenTemplate, presetAlbum, router]);

  dirtyRef.current = Boolean(original && formDirty(form, original));
  const savedStamp = creating ? "" : invitationList().find((item) => item.id === id)?.customerUpdatedAt || "";

  useEffect(() => {
    if (!ready) return;
    if (creating) {
      if (!chosenTemplate) return;
      const album = getAlbum(presetAlbum);
      const [groom, bride] = splitCouple(album?.customerName || "");
      adopt({ ...EMPTY, templateId: chosenTemplate, albumId: album?.id || "", groomName: groom, brideName: bride, weddingDate: album?.shootingDate || "" });
      return;
    }
    const saved = invitationList().find((item) => item.id === id);
    if (!saved) return setMissing(true);
    if (dirtyRef.current) return;
    const loaded: InvitationDraft = {
      albumId: saved.albumId,
      status: saved.status,
      templateId: saved.templateId || "classic",
      groomName: saved.groomName,
      brideName: saved.brideName,
      groomParents: saved.groomParents,
      brideParents: saved.brideParents,
      weddingDate: saved.weddingDate,
      weddingTime: saved.weddingTime,
      venue: saved.venue,
      address: saved.address,
      mapUrl: saved.mapUrl,
      message: saved.message,
      thankYou: saved.thankYou,
      musicUrl: saved.musicUrl,
      photoIds: saved.photoIds,
      content: normalizeContent(saved.content),
    };
    if (chosenTemplate) loaded.templateId = chosenTemplate;
    if (loaded.templateId === TRADITIONAL_TEMPLATE_ID && isBlankContent(loaded.content)) loaded.content = contentFromLegacy(loaded);
    adopt(applyTraditionalMirror(loaded));
  }, [ready, creating, id, presetAlbum, chosenTemplate, savedStamp]);

  useTitle(`${creating ? "Tạo thiệp" : "Sửa thiệp"} · PICORA`);
  if (!ready || !invitationsLoaded() || (creating && !chosenTemplate)) return null;
  if (missing) {
    return (
      <div className={`${ui.card} px-6 py-16 text-center`}>
        <p className="font-semibold">Không tìm thấy thiệp</p>
        <Link href="/admin/invitations" className={`${ui.secondary} mt-5`}>
          Về danh sách
        </Link>
      </div>
    );
  }

  const albums = getAlbums();
  const album = form.albumId ? getAlbum(form.albumId) : null;
  const photos = album?.photos || [];
  const traditional = form.templateId === TRADITIONAL_TEMPLATE_ID;
  const chosenIds = traditional ? contentPhotoIds(form.content) : form.photoIds;
  const chosen = chosenIds.flatMap((photoId) => {
    const photo = photos.find((item) => item.id === photoId);
    return photo ? [photo] : [];
  });
  const plan = getPlan();
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((current) => ({ ...current, [key]: value }));

  const setPhotoCrop = (photoId: string, crop: PhotoCrop | null) => {
    setForm((current) => {
      const photoCrops = { ...current.content.photoCrops };
      if (crop) photoCrops[photoId] = crop;
      else delete photoCrops[photoId];
      return { ...current, content: { ...current.content, photoCrops } };
    });
  };

  const togglePhoto = (photoId: string) => {
    if (!form.photoIds.includes(photoId) && form.photoIds.length >= 16) {
      toast("Một thiệp chọn tối đa 16 ảnh.", "error");
      return;
    }
    setForm((current) => {
      const has = current.photoIds.includes(photoId);
      if (has) return { ...current, photoIds: current.photoIds.filter((item) => item !== photoId) };
      if (current.photoIds.length >= 16) return current;
      return { ...current, photoIds: [...current.photoIds, photoId] };
    });
  };

  const persist = async (status: InvitationStatus) => {
    const next = applyTraditionalMirror({ ...applyFillToDraft(form, fillFromInvitation(form)), status });
    const found = fieldErrors(next, traditional ? new Set(photos.map((photo) => photo.id)) : null);
    setErrors(found);
    if (Object.keys(found).length) return toast(Object.values(found)[0], "error");
    setForm(next);
    setBusy(true);
    const result = await saveInvitation(creating ? null : id, next);
    setBusy(false);
    if (!result.ok) return toast(result.error, "error");
    setOriginal(next);
    toast(status === "draft" ? "Đã lưu bản nháp" : creating ? "Đã xuất bản thiệp" : "Đã lưu thiệp");
    if (creating) router.replace(`/admin/invitations/${result.id}`);
  };

  const saved = creating ? null : invitationList().find((item) => item.id === id) || null;
  const fillMarks = new Set<string>(saved ? pendingFillKeys(saved.fillChanges, saved.fillSeenAt) : []);
  const latestFill = saved?.fillChanges[0] || null;
  const templateMeta = getInvitationTemplate(form.templateId);
  const listed = studioTemplateList().find((item) => item.id === form.templateId);
  const changeQuery = new URLSearchParams();
  if (presetAlbum) changeQuery.set("album", presetAlbum);
  if (!creating) changeQuery.set("edit", id);
  const changeHref = `/admin/invitations/new${changeQuery.toString() ? `?${changeQuery}` : ""}`;
  const split = form.content.houseMode === "split";
  const published = saved?.status === "published";
  const splitLive = published && saved?.content.houseMode === "split";
  const setHouseMode = (houseMode: HouseMode) => setForm((current) => ({ ...current, content: { ...current.content, houseMode } }));
  const copyLink = (house?: House) => {
    if (!saved) return;
    void copyText(invitationUrl(saved, house)).then((ok) => toast(ok ? "Đã sao chép liên kết" : "Không sao chép được.", ok ? undefined : "error"));
  };
  const draftView = { ...form, id, studioId: "", slug: saved?.slug || "", fillToken: saved?.fillToken || "", fillChanges: saved?.fillChanges || [], customerUpdatedAt: saved?.customerUpdatedAt || "", fillSeenAt: saved?.fillSeenAt || "", createdAt: "", updatedAt: "" };
  const viewInvitation = split ? invitationForHouse(draftView, previewHouse) : draftView;
  const viewShareUrl = saved ? invitationUrl(saved, split ? previewHouse : undefined) : "";

  return (
    <>
      <PageHeader
        title={creating ? "Tạo thiệp" : `${form.groomName} & ${form.brideName}`}
        description={plan.invitations != null ? `Gói ${plan.name} tạo được ${plan.invitations} thiệp.` : "Thiệp dùng ảnh sẵn có của album, không tốn thêm dung lượng."}
        actions={
          saved ? (
            <>
              <button
                type="button"
                className={ui.secondary}
                onClick={() => {
                  void copyText(invitationFillUrl(saved)).then((ok) => toast(ok ? "Đã sao chép link điền cho khách" : "Không sao chép được.", ok ? undefined : "error"));
                }}
              >
                <Icon name="link" className="h-4 w-4" /> Link điền
              </button>
              {published && !splitLive ? (
                <>
                  <button type="button" className={ui.secondary} onClick={() => copyLink()}>
                    <Icon name="link" className="h-4 w-4" /> Sao chép link
                  </button>
                  <Link href={invitationPath(saved)} target="_blank" className={ui.secondary}>
                    <Icon name="external-link" className="h-4 w-4" /> Mở thiệp
                  </Link>
                </>
              ) : null}
            </>
          ) : null
        }
      />
      <form onSubmit={(event) => event.preventDefault()} className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-4">
          <section className={`${ui.card} flex flex-wrap items-center gap-4 p-5`}>
            {listed?.coverUrl ? (
              <span className="grid h-20 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-canvas ring-1 ring-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={listed.coverUrl} alt="" className="max-h-full max-w-full object-contain" />
              </span>
            ) : (
              <span className="h-20 w-14 shrink-0 rounded-xl" style={{ background: `linear-gradient(160deg, ${templateMeta.swatch.bg} 20%, ${templateMeta.swatch.accent})` }} />
            )}
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-mist">Mẫu đã chọn</span>
              <span className="mt-1 block truncate text-sm font-semibold text-ink">{listed?.name || templateMeta.name}</span>
              <span className="block truncate text-xs text-mist">{listed?.tagline ?? templateMeta.tagline}</span>
            </span>
            <Link href={changeHref} className={ui.secondary}>
              Đổi mẫu
            </Link>
          </section>
          <section className={`${ui.card} space-y-4 p-5`}>
            <div>
              <p className="font-semibold">Kiểu thiệp gửi khách</p>
              <p className="mt-1 text-sm text-mist">Khách vẫn điền một link. Studio chọn gửi một thiệp chung, hoặc tách hai thiệp cùng mẫu cho khách nhà trai và khách nhà gái.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Kiểu thiệp gửi khách">
              {([
                { id: "combined", title: "Gộp 1 thiệp", hint: "Một link, hiện lịch và bản đồ cả hai nhà." },
                { id: "split", title: "Tách 2 thiệp", hint: "Link nhà trai và link nhà gái. Mỗi thiệp chỉ hiện lễ, ăn cỗ, bản đồ và hộp quà của nhà đó." },
              ] as const).map((option) => {
                const active = form.content.houseMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setHouseMode(option.id)}
                    className={cn("rounded-xl border p-4 text-left transition", active ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-line hover:bg-canvas")}
                  >
                    <span className="block text-sm font-semibold text-ink">{option.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-mist">{option.hint}</span>
                  </button>
                );
              })}
            </div>
            {split ? (
              <div className="space-y-2">
                {HOUSES.map((house) => (
                  <div key={house.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-line px-4 py-3">
                    <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white", house.id === "groom" ? "bg-[#2F5D8C]" : "bg-[#8A3D52]")}>{house.label}</span>
                    <span className="min-w-0 flex-1 truncate text-xs text-mist">{splitLive && saved ? invitationPath(saved, house.id) : published ? "Lưu thiệp để bật link này" : "Có link sau khi xuất bản"}</span>
                    {splitLive && saved ? (
                      <>
                        <button type="button" className={ui.secondary} onClick={() => copyLink(house.id)}>
                          <Icon name="link" className="h-4 w-4" /> Sao chép
                        </button>
                        <Link href={invitationPath(saved, house.id)} target="_blank" className={ui.secondary}>
                          <Icon name="external-link" className="h-4 w-4" /> Mở
                        </Link>
                      </>
                    ) : null}
                  </div>
                ))}
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-xs font-semibold text-mist">Xem trước:</span>
                  <div className="flex rounded-lg border border-line bg-canvas p-0.5" role="group" aria-label="Xem trước thiệp nhà">
                    {HOUSES.map((house) => (
                      <button
                        key={house.id}
                        type="button"
                        aria-pressed={previewHouse === house.id}
                        onClick={() => setPreviewHouse(house.id)}
                        className={cn("rounded-md px-3 py-1.5 text-xs font-semibold transition", previewHouse === house.id ? "bg-surface text-ink shadow-sm" : "text-mist hover:text-ink")}
                      >
                        {house.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </section>
          {traditional ? null : (
            <>
              <section className={`${ui.card} space-y-4 p-5`}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <GuestMark on={fillMarks.has("groomName")}>
                    <TextField id="groom" label="Chú rể" required value={form.groomName} error={errors.groomName} onChange={(event) => set("groomName", event.target.value)} />
                  </GuestMark>
                  <GuestMark on={fillMarks.has("brideName")}>
                    <TextField id="bride" label="Cô dâu" required value={form.brideName} error={errors.brideName} onChange={(event) => set("brideName", event.target.value)} />
                  </GuestMark>
                </div>
              </section>
              <StudioHouseFields draft={form} marks={fillMarks} onChange={(recipe) => { setErrors({}); setForm((current) => recipe(current)); }} />
              <section className={`${ui.card} space-y-4 p-5`}>
                <TextArea id="message" label="Lời mời" rows={3} value={form.message} onChange={(event) => set("message", event.target.value)} />
                <TextArea id="thanks" label="Lời cảm ơn" rows={2} value={form.thankYou} onChange={(event) => set("thankYou", event.target.value)} />
                <MusicUploadField value={form.musicUrl} error={errors.musicUrl} onChange={(musicUrl) => set("musicUrl", musicUrl)} />
              </section>
            </>
          )}
          {traditional ? (
            <TraditionalForm draft={form} albums={albums} photos={photos} errors={errors} marks={fillMarks} onChange={(next) => { setErrors({}); setForm(next); }} />
          ) : (
            <section className={`${ui.card} space-y-4 p-5`}>
              <SelectField
                id="album"
                label="Album ảnh"
                value={form.albumId}
                options={[{ value: "", label: "Không dùng album" }, ...albums.map((item) => ({ value: item.id, label: item.name }))]}
                onChange={(event) => setForm((current) => ({ ...current, albumId: event.target.value, photoIds: [], content: { ...current.content, photoCrops: {} } }))}
              />
              {photos.length ? (
                <>
                  <p className="text-sm text-mist">
                    {form.templateId === "golden-letter"
                      ? "Chọn tối đa 16 ảnh. Ảnh đầu mở đầu bức thư, các ảnh sau nằm trong tuyển tập."
                      : form.templateId === "vintage-burgundy" || form.templateId === HOA_BAN_TRANG_TEMPLATE_ID
                        ? "Chọn tối đa 16 ảnh. Ảnh đầu nổi trên phong bì Polaroid, các ảnh sau nằm trong album."
                        : "Chọn tối đa 16 ảnh. Ảnh đầu là ảnh bìa, ảnh thứ hai là ảnh cặp đôi, các ảnh sau xếp bên dưới lịch."}
                  </p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {photos.map((photo) => {
                      const order = form.photoIds.indexOf(photo.id);
                      const crop = form.content.photoCrops[photo.id];
                      return (
                        <PhotoPickThumb
                          key={photo.id}
                          photo={photo}
                          selected={order >= 0}
                          order={order}
                          crop={crop}
                          onToggle={() => togglePhoto(photo.id)}
                          onCrop={() => {
                            const src = photoSrc(photo, 1600);
                            if (!src) {
                              toast("Không mở được ảnh này.", "error");
                              return;
                            }
                            setCroppingId(photo.id);
                          }}
                          onClearCrop={() => setPhotoCrop(photo.id, null)}
                        />
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className="text-sm text-mist">{form.albumId ? "Album này chưa có ảnh." : "Chọn album để lấy ảnh cho thiệp."}</p>
              )}
              <ShareImageField
                photos={photos}
                value={form.content.shareImageKey}
                onChange={(shareImageKey) => setForm((current) => ({ ...current, content: { ...current.content, shareImageKey } }))}
              />
            </section>
          )}
        </div>
        <aside className="space-y-4 xl:sticky xl:top-4 xl:self-start">
          {latestFill ? (
            <section className={`${ui.card} space-y-3 p-5`}>
              <p className="font-semibold">{fillMarks.size ? "Khách vừa cập nhật thông tin" : "Lần khách gửi gần nhất"}</p>
              <p className="text-xs text-mist">{new Date(latestFill.at).toLocaleString("vi-VN")}</p>
              <ul className="space-y-2 text-sm">
                {latestFill.fields.map((field) => (
                  <li key={field.key}>
                    <span className="font-semibold">{field.label}</span>
                    <span className="mt-0.5 block text-mist">
                      {field.from || "(trống)"} → {field.to || "(trống)"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <section className={`${ui.card} space-y-3 p-5`}>
            <p className="text-sm text-mist">{saved ? "Link điền dùng được cả sau khi xuất bản. Khách chỉ nhập chữ; mẫu và ảnh do bạn giữ. Thiệp public cập nhật ngay khi khách gửi." : "Lưu thiệp để lấy link gửi khách điền thông tin."}</p>
            <button type="button" disabled={busy || !original || !formDirty(form, original)} onClick={() => void persist("draft")} className={`${ui.secondary} w-full`}>
              Lưu nháp
            </button>
            <button type="button" disabled={busy || !original || !formDirty(form, original)} onClick={() => void persist("published")} className={`${ui.primary} w-full`}>
              {busy ? "Đang lưu..." : "Xuất bản"}
            </button>
            <button type="button" onClick={() => setPreview(true)} className={`${ui.secondary} w-full ${traditional ? "xl:hidden" : ""}`}>
              <Icon name="eye" className="h-4 w-4" /> Xem trước
            </button>
          </section>
          {traditional ? (
            <div className="hidden max-h-[calc(100vh-15rem)] overflow-y-auto rounded-2xl border border-line xl:block">
              <InvitationView key={split ? previewHouse : "all"} invitation={viewInvitation} studioName={currentStudio()?.name || ""} photos={chosen} shareUrl={viewShareUrl} showBrand={plan.id === "free"} preview />
            </div>
          ) : null}
        </aside>
      </form>
      {preview ? (
        <InvitationPreviewModal templateId={form.templateId} onClose={() => setPreview(false)}>
          <InvitationView key={split ? previewHouse : "all"} invitation={viewInvitation} studioName={currentStudio()?.name || ""} photos={chosen} shareUrl={viewShareUrl} showBrand={plan.id === "free"} preview />
        </InvitationPreviewModal>
      ) : null}
      {croppingId
        ? (() => {
            const photo = photos.find((item) => item.id === croppingId);
            const src = photo ? photoSrc(photo, 1600) : "";
            if (!photo || !src) return null;
            return (
              <PhotoCropModal
                src={src}
                initial={form.content.photoCrops[photo.id]}
                onCancel={() => setCroppingId("")}
                onConfirm={(crop) => {
                  setPhotoCrop(photo.id, crop);
                  setCroppingId("");
                  toast("Đã cắt ảnh. Nhớ Lưu nháp / Xuất bản.");
                }}
              />
            );
          })()
        : null}
    </>
  );
}
