"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { FieldError } from "@/components/ui/fields";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/format";
import type { PlatformMusicTrack } from "@/lib/types";
import { ui } from "@/lib/ui";

function TrackButton({ track, active, onSelect }: { track: PlatformMusicTrack; active: boolean; onSelect: (track: PlatformMusicTrack) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(track)}
      aria-pressed={active}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition",
        active ? "border-primary bg-primary/10" : "border-line bg-surface hover:border-primary/40",
      )}
    >
      <Icon name="music" className="h-4 w-4 shrink-0 text-mist" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink">{track.title}</span>
        {track.artist ? <span className="mt-0.5 block truncate text-xs text-mist">{track.artist}</span> : null}
      </span>
      {active ? <Icon name="check" className="h-4 w-4 shrink-0 text-primary" /> : null}
    </button>
  );
}

export function MusicLibraryModal({
  tracks,
  studioTracks,
  value,
  busy,
  ready,
  error,
  onSelect,
  onUpload,
  onClose,
}: {
  tracks: PlatformMusicTrack[];
  studioTracks: PlatformMusicTrack[];
  value: string;
  busy: boolean;
  ready: boolean;
  error?: string;
  onSelect: (track: PlatformMusicTrack) => void;
  onUpload: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const empty = ready && !tracks.length && !studioTracks.length;

  return createPortal(
    <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/50 px-4" onClick={(event) => event.target === event.currentTarget && !busy && onClose()}>
      <div className="flex max-h-[min(32rem,86svh)] w-full max-w-md flex-col rounded-2xl bg-surface p-5 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="music-library-title">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="music-library-title" className="text-lg font-semibold tracking-tight text-ink">
              Chọn nhạc nền
            </h2>
            <p className="mt-1 text-sm text-mist">Chọn bài trong danh sách, hoặc tải MP3 để lưu và dùng lại.</p>
          </div>
          <button type="button" onClick={onClose} disabled={busy} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-mist hover:bg-canvas" aria-label="Đóng">
            <Icon name="x" className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          {!ready ? <p className="text-sm text-mist">Đang tải danh sách...</p> : null}
          {empty ? <p className="text-sm text-mist">Chưa có bài nào. Tải một file MP3, tên bài sẽ được lưu vào danh sách này.</p> : null}
          {studioTracks.length ? (
            <section className="space-y-2">
              <h3 className="text-xs font-semibold tracking-wide text-mist uppercase">Bài của studio</h3>
              {studioTracks.map((track) => (
                <TrackButton key={track.id} track={track} active={value === track.storageKey} onSelect={onSelect} />
              ))}
            </section>
          ) : null}
          {tracks.length ? (
            <section className="space-y-2">
              <h3 className="text-xs font-semibold tracking-wide text-mist uppercase">Gợi ý</h3>
              {tracks.map((track) => (
                <TrackButton key={track.id} track={track} active={value === track.storageKey} onSelect={onSelect} />
              ))}
            </section>
          ) : null}
        </div>
        <FieldError message={error} />
        <button type="button" disabled={busy} className={cn(ui.secondary, "mt-4 w-full")} onClick={onUpload}>
          <Icon name="upload" className="h-4 w-4" />
          {busy ? "Đang tải..." : "Tải bài hát mới"}
        </button>
      </div>
    </div>,
    document.body,
  );
}
