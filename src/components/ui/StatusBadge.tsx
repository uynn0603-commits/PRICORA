import { badge } from "@/lib/semantic-ui";
import type { EffectiveStatus } from "@/lib/types";

const STYLES: Record<EffectiveStatus, string> = {
  published: badge.emerald,
  draft: "border border-line bg-canvas text-ink dark:border-line dark:bg-surface-raised dark:text-ink",
  hidden: badge.amber,
  expired: badge.rose,
};

/** Nền đặc trên ảnh bìa — tránh badge trong suốt bị nhòa. */
const COVER_STYLES: Record<EffectiveStatus, string> = {
  published: "border border-emerald-400/60 bg-emerald-600 text-white shadow-[0_2px_10px_rgb(0_0_0/0.38)]",
  draft: "border border-white/30 bg-[#1f1d28]/92 text-white shadow-[0_2px_10px_rgb(0_0_0/0.38)] backdrop-blur-[2px]",
  hidden: "border border-amber-400/60 bg-amber-600 text-white shadow-[0_2px_10px_rgb(0_0_0/0.38)]",
  expired: "border border-rose-400/60 bg-rose-600 text-white shadow-[0_2px_10px_rgb(0_0_0/0.38)]",
};

const LABELS: Record<EffectiveStatus, string> = {
  published: "Đã xuất bản",
  draft: "Bản nháp",
  hidden: "Đã ẩn",
  expired: "Hết hạn",
};

export function statusLabel(status?: string): string {
  return LABELS[status as EffectiveStatus] || LABELS.draft;
}

export function StatusBadge({ status, onCover = false }: { status?: string; onCover?: boolean }) {
  const key: EffectiveStatus = status && status in STYLES ? (status as EffectiveStatus) : "draft";
  const look = onCover ? COVER_STYLES[key] : STYLES[key];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${look}`}>{LABELS[key]}</span>;
}