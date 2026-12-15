"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { TemplateFace } from "@/components/invitations/TemplateFaces";
import { Icon } from "@/components/ui/Icon";
import type { InvitationTemplateCard } from "@/lib/invitation-catalog";
import { ApiError, errorMessage } from "@/lib/api";
import { confirmDelete, toast } from "@/lib/overlay";
import { TemplateInvitationPreviewModal } from "@/components/platform/TemplateInvitationPreviewModal";
import {
  changeTemplateCover,
  deletePlatformTemplate,
  loadPlatformTemplates,
  orderPlatformTemplates,
  removeTemplateCover,
  savePlatformTemplate,
} from "@/lib/store";
import { ui } from "@/lib/ui";

function TemplateCard({
  template,
  busy,
  dragging,
  over,
  onDragStart,
  onDragOver,
  onDragEnd,
  onDrop,
  onPreview,
  onSaved,
  onDeleted,
}: {
  template: InvitationTemplateCard;
  busy: boolean;
  dragging: boolean;
  over: boolean;
  onDragStart: () => void;
  onDragOver: () => void;
  onDragEnd: () => void;
  onDrop: () => void;
  onPreview: () => void;
  onSaved: (template: InvitationTemplateCard) => void;
  onDeleted: (id: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const [name, setName] = useState(template.name);
  const [tagline, setTagline] = useState(template.tagline);
  const [description, setDescription] = useState(template.description);
  const [featured, setFeatured] = useState(template.featured);
  const [enabled, setEnabled] = useState(template.enabled);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(template.name);
    setTagline(template.tagline);
    setDescription(template.description);
    setFeatured(template.featured);
    setEnabled(template.enabled);
  }, [template]);

  const save = async () => {
    setSaving(true);
    const result = await savePlatformTemplate(template.id, { name: name.trim(), tagline: tagline.trim(), description: description.trim(), featured, enabled });
    setSaving(false);
    if (!result.ok) return toast(result.error, "error");
    onSaved(result.template);
    toast("Đã lưu mẫu thiệp");
  };

  const pickCover = async (file: File | undefined) => {
    if (!file) return;
    setSaving(true);
    const result = await changeTemplateCover(template.id, file);
    setSaving(false);
    if (fileRef.current) fileRef.current.value = "";
    if (!result.ok) return toast(result.error, "error");
    onSaved(result.template);
    toast("Đã cập nhật ảnh đại diện");
  };

  const clearCover = async () => {
    const ok = await confirmDelete({
      title: "Gỡ ảnh đại diện?",
      message: "Ảnh đại diện tùy chỉnh của mẫu sẽ bị xóa. Studio sẽ thấy ảnh mặc định trong gói thiết kế.",
      confirmText: "Gỡ ảnh",
    });
    if (!ok) return;
    setSaving(true);
    const result = await removeTemplateCover(template.id);
    setSaving(false);
    if (!result.ok) return toast(result.error, "error");
    onSaved(result.template);
    toast("Đã gỡ ảnh đại diện");
  };

  const removeTemplate = async () => {
    const label = name.trim() || template.name;
    const ok = await confirmDelete({
      title: `Xóa mẫu “${label}”?`,
      message:
        "Mẫu sẽ biến mất khỏi danh sách studio. Thiệp đã tạo với mẫu này vẫn mở bình thường; studio không thể chọn mẫu cho thiệp mới.",
      confirmText: "Xóa mẫu",
    });
    if (!ok) return;
    setSaving(true);
    const result = await deletePlatformTemplate(template.id);
    setSaving(false);
    if (!result.ok) return toast(result.error, "error");
    onDeleted(template.id);
    toast("Đã xóa mẫu thiệp");
  };

  const locked = busy || saving;
  const dirty =
    name !== template.name ||
    tagline !== template.tagline ||
    description !== template.description ||
    featured !== template.featured ||
    enabled !== template.enabled;

  const startDrag = (event: DragEvent<HTMLButtonElement>) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", template.id);
    const card = cardRef.current;
    if (card) {
      const rect = card.getBoundingClientRect();
      const clone = card.cloneNode(true) as HTMLElement;
      clone.style.position = "fixed";
      clone.style.top = "-2000px";
      clone.style.left = "0";
      clone.style.width = `${rect.width}px`;
      clone.style.margin = "0";
      clone.style.opacity = "0.55";
      clone.style.pointerEvents = "none";
      clone.style.boxShadow = "0 16px 40px rgba(28, 25, 23, 0.18)";
      document.body.appendChild(clone);
      event.dataTransfer.setDragImage(clone, event.clientX - rect.left, event.clientY - rect.top);
      window.setTimeout(() => clone.remove(), 0);
    }
    onDragStart();
  };

  return (
    <article
      ref={cardRef}
      className={`${ui.card} grid gap-5 p-5 transition-opacity duration-150 sm:grid-cols-[160px_minmax(0,1fr)] ${dragging ? "opacity-40" : ""} ${over ? "ring-2 ring-primary" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        onDragOver();
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDrop();
      }}
    >
      <div>
        <div className="relative aspect-[3/5] overflow-hidden rounded-2xl bg-[#111] ring-1 ring-black/5">
          {template.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={template.coverUrl} alt="" draggable={false} className="h-full w-full object-cover" />
          ) : (
            <TemplateFace id={template.id} />
          )}
          {featured ? <span className="absolute right-2 top-2 rounded-full bg-[#7B61FF] px-2 py-0.5 text-[11px] font-semibold text-white">Hot</span> : null}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => void pickCover(event.target.files?.[0])} />
        <button type="button" className={`${ui.secondary} mt-3 w-full`} disabled={locked} onClick={() => fileRef.current?.click()}>
          <Icon name="image" className="h-4 w-4" /> {template.coverUrl ? "Đổi ảnh" : "Ảnh đại diện"}
        </button>
        {template.coverUrl ? (
          <button type="button" className={`${ui.ghost} mt-1 w-full`} disabled={locked} onClick={() => void clearCover()}>
            Gỡ ảnh
          </button>
        ) : null}
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">{template.id}</p>
          <button
            type="button"
            draggable={!locked}
            onDragStart={startDrag}
            onDragEnd={onDragEnd}
            disabled={locked}
            aria-label="Kéo để sắp xếp"
            className="grid h-9 w-9 cursor-grab place-items-center rounded-lg text-mist hover:bg-canvas active:cursor-grabbing disabled:cursor-not-allowed"
          >
            <Icon name="grip-vertical" className="h-4 w-4" />
          </button>
        </div>
        <label className="block">
          <span className={ui.label}>Tên mẫu</span>
          <input className={ui.input} value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="block">
          <span className={ui.label}>Dòng phụ</span>
          <input className={ui.input} value={tagline} onChange={(event) => setTagline(event.target.value)} />
        </label>
        <label className="block">
          <span className={ui.label}>Mô tả</span>
          <textarea className="h-20 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} />
            Gắn nhãn Hot
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
            Hiện cho studio
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button type="button" className={`${ui.primary} shrink-0`} disabled={locked || !dirty || !name.trim()} onClick={() => void save()}>
            Lưu mẫu
          </button>
          <button
            type="button"
            disabled={locked}
            onClick={onPreview}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold shadow-sm transition hover:shadow-md disabled:pointer-events-none disabled:opacity-40"
            style={{
              borderColor: `${template.swatch.accent}40`,
              background: `linear-gradient(135deg, ${template.swatch.bg} 0%, #ffffff 72%)`,
              color: template.swatch.ink,
            }}
          >
            <span className="grid h-7 w-7 place-items-center rounded-lg" style={{ backgroundColor: `${template.swatch.accent}18`, color: template.swatch.accent }}>
              <Icon name="expand" className="h-3.5 w-3.5" />
            </span>
            Xem mẫu thiệp
          </button>
          <button type="button" className={`${ui.ghost} shrink-0 text-rose-600 hover:bg-rose-500/10`} disabled={locked} onClick={() => void removeTemplate()}>
            <Icon name="trash-2" className="h-4 w-4" /> Xóa mẫu
          </button>
        </div>
      </div>
    </article>
  );
}

export function PlatformTemplatesTab() {
  const [items, setItems] = useState<InvitationTemplateCard[] | null>(null);
  const [error, setError] = useState("");
  const [moving, setMoving] = useState(false);
  const [overId, setOverId] = useState("");
  const [draggingId, setDraggingId] = useState("");
  const dragId = useRef("");
  const [preview, setPreview] = useState<InvitationTemplateCard | null>(null);
  const [previewEntranceRevealed, setPreviewEntranceRevealed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    void loadPlatformTemplates()
      .then(setItems)
      .catch((error) => {
        const message = errorMessage(error, "Không tải được danh sách mẫu thiệp.");
        const hint = error instanceof ApiError ? error.data?.hint : "";
        setError(hint ? `${message} — ${hint}` : message);
      });
  }, []);

  const reorder = async (fromId: string, toId: string) => {
    if (!items || !fromId || fromId === toId) return;
    const next = items.slice();
    const from = next.findIndex((item) => item.id === fromId);
    const to = next.findIndex((item) => item.id === toId);
    if (from < 0 || to < 0) return;
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setItems(next);
    setMoving(true);
    const result = await orderPlatformTemplates(next.map((template) => template.id));
    setMoving(false);
    if (!result.ok) {
      setItems(items);
      toast(result.error, "error");
      return;
    }
    setItems(result.templates);
  };

  if (error) return <p className="mt-6 text-sm text-rose-600">{error}</p>;
  if (!items) return <p className="mt-6 text-sm text-mist">Đang tải mẫu thiệp...</p>;

  return (
    <div className="mt-6 space-y-4">
      <p className="max-w-2xl text-sm text-mist">Kéo biểu tượng bên cạnh tên mẫu để đổi thứ tự. Bấm Xem mẫu thiệp để xem trang khách mở trên điện thoại, máy tính bảng và máy tính.</p>
      {preview ? <TemplateInvitationPreviewModal template={preview} onClose={() => setPreview(null)} /> : null}
      {items.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          onPreview={() => setPreview(template)}
          busy={moving}
          dragging={draggingId === template.id}
          over={overId === template.id && dragId.current !== template.id}
          onDragStart={() => {
            dragId.current = template.id;
            setDraggingId(template.id);
          }}
          onDragOver={() => setOverId(template.id)}
          onDragEnd={() => {
            dragId.current = "";
            setDraggingId("");
            setOverId("");
          }}
          onDrop={() => {
            const from = dragId.current;
            dragId.current = "";
            setDraggingId("");
            setOverId("");
            void reorder(from, template.id);
          }}
          onSaved={(saved) => setItems((current) => (current || []).map((item) => (item.id === saved.id ? saved : item)))}
          onDeleted={(id) => {
            setItems((current) => (current || []).filter((item) => item.id !== id));
            setPreview((current) => (current?.id === id ? null : current));
          }}
        />
      ))}
    </div>
  );
}
