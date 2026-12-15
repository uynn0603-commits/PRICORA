"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { InvitationView } from "@/components/invitations/InvitationView";
import { Icon } from "@/components/ui/Icon";
import type { InvitationTemplateCard } from "@/lib/invitation-catalog";
import { entranceCoverBackground, invitationHasEntrance } from "@/lib/invitation-entrance";
import { cn } from "@/lib/format";
import { DEMO_STUDIO_NAME, demoInvitation } from "@/lib/invitation-template-demo";
import { loadPlatformMusic } from "@/lib/store";
import type { Invitation } from "@/lib/types";

type Device = "phone" | "tablet" | "desktop";

const DEVICES: Array<{ id: Device; label: string; icon: string; maxWidth: number | null }> = [
  { id: "phone", label: "Điện thoại", icon: "smartphone", maxWidth: 390 },
  { id: "tablet", label: "Máy tính bảng", icon: "layout-grid", maxWidth: 768 },
  { id: "desktop", label: "Máy tính", icon: "monitor", maxWidth: null },
];

export function TemplateInvitationPreviewModal({
  template,
  entranceRevealedInitially = false,
  onEntranceRevealedChange,
  onClose,
}: {
  template: InvitationTemplateCard;
  entranceRevealedInitially?: boolean;
  onEntranceRevealedChange?: (templateId: string, revealed: boolean) => void;
  onClose: () => void;
}) {
  const [device, setDevice] = useState<Device>("phone");
  const [entranceRevealed, setEntranceRevealed] = useState(entranceRevealedInitially);
  const [invitation, setInvitation] = useState<Invitation>(() => demoInvitation(template.id));
  const onCloseRef = useRef(onClose);
  const frame = DEVICES.find((item) => item.id === device) || DEVICES[0];
  const hasEntrance = invitationHasEntrance(template.id);
  const coverBg = entranceCoverBackground(template.id);
  const showEntranceReset = hasEntrance && entranceRevealed;

  useEffect(() => {
    const base = demoInvitation(template.id);
    setInvitation(base);
    let cancelled = false;
    void loadPlatformMusic()
      .then((tracks) => {
        const track = tracks.find((item) => item.enabled) || tracks[0];
        if (cancelled || !track) return;
        setInvitation({ ...base, musicUrl: track.storageKey });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [template.id]);

  useEffect(() => {
    setEntranceRevealed(entranceRevealedInitially);
  }, [template.id, entranceRevealedInitially]);

  const setRevealed = (revealed: boolean) => {
    setEntranceRevealed(revealed);
    onEntranceRevealedChange?.(template.id, revealed);
  };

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
      aria-labelledby="template-invitation-preview-title"
      className="fixed inset-0 z-[80] flex flex-col bg-canvas text-ink"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <header className="shrink-0 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur sm:px-5">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 id="template-invitation-preview-title" className="truncate text-sm font-semibold text-ink sm:text-base">
              Xem trước thiệp mời
            </h2>
            <p className="truncate text-xs text-mist sm:text-sm">
              {template.name}
              <span className="text-mist/80"> · dữ liệu mẫu</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {showEntranceReset ? (
              <button
                type="button"
                onClick={() => setRevealed(false)}
                className="rounded-full px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-line hover:bg-canvas"
              >
                Màn chờ
              </button>
            ) : null}
            <div className="flex rounded-lg border border-line bg-canvas p-0.5" role="group" aria-label="Kích thước màn hình">
              {DEVICES.map((item) => (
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
            <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-mist hover:bg-canvas hover:text-ink" aria-label="Đóng">
              <Icon name="x" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>
      <main
        className={cn(
          "min-h-0 flex-1",
          hasEntrance && !entranceRevealed
            ? "overflow-hidden"
            : "overflow-y-auto bg-[#b3b0ab] [background-image:radial-gradient(circle_at_1px_1px,rgba(0,0,0,0.07)_1px,transparent_0)] [background-size:20px_20px]",
        )}
        style={hasEntrance && !entranceRevealed && coverBg ? { backgroundColor: coverBg } : undefined}
      >
        <div
          className={cn(
            "mx-auto min-h-full w-full transition-[max-width] duration-300 ease-out",
            hasEntrance && !entranceRevealed && "flex h-full flex-col",
          )}
          style={{
            maxWidth:
              hasEntrance && !entranceRevealed && !frame.maxWidth
                ? "100%"
                : frame.maxWidth
                  ? `${frame.maxWidth}px`
                  : "1280px",
          }}
        >
          <InvitationView
            key={template.id}
            invitation={invitation}
            studioName={DEMO_STUDIO_NAME}
            photos={[]}
            shareUrl=""
            showBrand={false}
            preview
            catalogPreview={template.id === "golden-letter"}
            entranceRevealed={hasEntrance ? entranceRevealed : undefined}
            onEntranceReveal={() => setRevealed(true)}
          />
        </div>
      </main>
    </div>,
    document.body,
  );
}