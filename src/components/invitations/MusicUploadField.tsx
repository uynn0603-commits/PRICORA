"use client";

import { useEffect, useRef, useState } from "react";
import { FieldError } from "@/components/ui/fields";
import { errorMessage } from "@/lib/api";
import { cn } from "@/lib/format";
import { isStoredMusic, musicSrc } from "@/lib/invitation-content";
import { loadMusicLibrary, uploadInvitationMusic } from "@/lib/store";
import type { PlatformMusicTrack } from "@/lib/types";
import { ui } from "@/lib/ui";

export function MusicUploadField({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [library, setLibrary] = useState<PlatformMusicTrack[]>([]);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState("");
  const src = musicSrc(value);
  const fromLibrary = library.some((track) => track.storageKey === value);
  const custom = Boolean(value) && !fromLibrary;
  const studioFile = custom && isStoredMusic(value);

  useEffect(() => {
    void loadMusicLibrary().then(setLibrary);
  }, []);

  const pick = async (file?: File) => {
    if (!file) return;
    setLocalError("");
    setBusy(true);
    try {
      onChange(await uploadInvitationMusic(file));
    } catch (caught) {
      setLocalError(errorMessage(caught, "Không tải được file nhạc."));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <p className={ui.label}>Nhạc nền</p>
      {library.length || studioFile ? (
        <div className="mb-3 grid gap-2 sm:grid-cols-2">
          {library.map((track) => {
            const active = value === track.storageKey;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onChange(active ? "" : track.storageKey)}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-left transition",
                  active ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-line bg-surface hover:border-primary/40",
                )}
              >
                <span className="block text-sm font-semibold text-ink">{track.title}</span>
                {track.artist ? <span className="mt-0.5 block text-xs text-mist">{track.artist}</span> : null}
              </button>
            );
          })}
          {studioFile ? (
            <button
              type="button"
              onClick={() => onChange("")}
              className="rounded-xl border border-primary bg-primary/5 px-3 py-2.5 text-left ring-2 ring-primary/20"
            >
              <span className="block text-sm font-semibold text-ink">Bài hát của studio</span>
              <span className="mt-0.5 block text-xs text-mist">File MP3 bạn vừa tải lên</span>
            </button>
          ) : null}
        </div>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept="audio/mpeg,.mp3"
        className="sr-only"
        onChange={(event) => void pick(event.target.files?.[0] || undefined)}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={busy} className={ui.secondary} onClick={() => inputRef.current?.click()}>
          {busy ? "Đang tải..." : studioFile ? "Đổi file của studio" : "Tải bài hát mới"}
        </button>
        {value ? (
          <button type="button" disabled={busy} className={ui.ghost} onClick={() => onChange("")}>
            Gỡ nhạc
          </button>
        ) : null}
      </div>
      {src ? <audio className="mt-3 w-full" src={src} controls preload="none" /> : null}
      <p className="mt-1.5 text-xs leading-relaxed text-mist">
        {library.length ? "Chọn một bài gợi ý, hoặc tải MP3 của studio (tối đa 15 MB)." : "File MP3, tối đa 15 MB. Khách bấm nút trên thiệp để nghe."}
      </p>
      <FieldError message={error || localError} />
    </div>
  );
}
