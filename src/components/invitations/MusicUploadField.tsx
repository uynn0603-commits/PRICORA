"use client";

import { useEffect, useRef, useState } from "react";
import { MusicLibraryModal } from "@/components/invitations/MusicLibraryModal";
import { MusicPlayerBar } from "@/components/invitations/MusicPlayerBar";
import { FieldError } from "@/components/ui/fields";
import { Icon } from "@/components/ui/Icon";
import { errorMessage } from "@/lib/api";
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
  const [tracks, setTracks] = useState<PlatformMusicTrack[]>([]);
  const [studioTracks, setStudioTracks] = useState<PlatformMusicTrack[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState("");
  const src = musicSrc(value);
  const selected = studioTracks.find((track) => track.storageKey === value) || tracks.find((track) => track.storageKey === value);
  const studioFile = Boolean(value) && !selected && isStoredMusic(value);

  useEffect(() => {
    void loadMusicLibrary()
      .then((library) => {
        setTracks(library.tracks);
        setStudioTracks(library.studioTracks);
      })
      .finally(() => setReady(true));
  }, []);

  const pick = async (file?: File) => {
    if (!file) return;
    setLocalError("");
    setBusy(true);
    try {
      const track = await uploadInvitationMusic(file);
      setStudioTracks((current) => [track, ...current.filter((item) => item.id !== track.id)]);
      onChange(track.storageKey);
      setOpen(false);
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
      <input
        ref={inputRef}
        type="file"
        accept="audio/mpeg,.mp3"
        className="sr-only"
        onChange={(event) => void pick(event.target.files?.[0] || undefined)}
      />
      {src ? (
        <MusicPlayerBar
          src={src}
          title={selected?.title || (studioFile ? "Bài hát của studio" : "Nhạc nền")}
          artist={selected?.artist}
          onReplace={() => setOpen(true)}
          onRemove={() => onChange("")}
        />
      ) : (
        <>
          <button type="button" className={ui.secondary} onClick={() => setOpen(true)}>
            <Icon name="music" className="h-4 w-4" />
            Chọn nhạc
          </button>
          <p className="mt-1.5 text-xs leading-relaxed text-mist">Mở danh sách để chọn bài, hoặc tải MP3. Tên bài được lưu lại cho lần sau.</p>
        </>
      )}
      {open ? (
        <MusicLibraryModal
          tracks={tracks}
          studioTracks={studioTracks}
          value={value}
          busy={busy}
          ready={ready}
          error={localError}
          onSelect={(track) => {
            onChange(track.storageKey);
            setOpen(false);
          }}
          onUpload={() => inputRef.current?.click()}
          onClose={() => {
            if (!busy) setOpen(false);
          }}
        />
      ) : null}
      <FieldError message={error || localError} />
    </div>
  );
}
