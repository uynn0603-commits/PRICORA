"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { musicSrc } from "@/lib/invitation-content";
import { confirmDialog, toast } from "@/lib/overlay";
import { deletePlatformMusic, loadPlatformMusic, savePlatformMusic, uploadPlatformMusic } from "@/lib/store";
import type { PlatformMusicTrack } from "@/lib/types";
import { ui } from "@/lib/ui";

export function PlatformMusicTab() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [tracks, setTracks] = useState<PlatformMusicTrack[] | null>(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    try {
      setTracks(await loadPlatformMusic());
    } catch (error) {
      toast(error instanceof Error ? error.message : "Không tải được thư viện nhạc.", "error");
      setTracks([]);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const add = async () => {
    if (!file) return toast("Hãy chọn file MP3.", "error");
    if (!title.trim()) return toast("Vui lòng nhập tên bài hát.", "error");
    setBusy(true);
    const result = await uploadPlatformMusic(file, title.trim(), artist.trim());
    setBusy(false);
    if (!result.ok) return toast(result.error, "error");
    setTitle("");
    setArtist("");
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
    setTracks((current) => [...(current || []), result.track]);
    toast("Đã thêm bài hát gợi ý");
  };

  const toggle = async (track: PlatformMusicTrack) => {
    const result = await savePlatformMusic(track.id, { enabled: !track.enabled });
    if (!result.ok) return toast(result.error, "error");
    setTracks((current) => (current || []).map((item) => (item.id === track.id ? result.track : item)));
  };

  const remove = async (track: PlatformMusicTrack) => {
    const ok = await confirmDialog({
      title: `Xóa “${track.title}”?`,
      message: "Studio đang chọn bài này trên thiệp sẽ mất nhạc nền cho đến khi chọn bài khác.",
      confirmText: "Xóa bài hát",
      danger: true,
    });
    if (!ok) return;
    const result = await deletePlatformMusic(track.id);
    if (!result.ok) return toast(result.error, "error");
    setTracks((current) => (current || []).filter((item) => item.id !== track.id));
    toast("Đã xóa bài hát");
  };

  return (
    <section className="mt-6 space-y-4">
      <div className={`${ui.card} space-y-4 p-5`}>
        <div>
          <h2 className="text-lg font-semibold">Thêm bài gợi ý</h2>
          <p className="mt-1 text-sm text-mist">Studio thấy các bài đang bật và có thể chọn cho thiệp, hoặc tự tải MP3 của họ.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={ui.label}>Tên bài hát</span>
            <input className={ui.input} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ví dụ: Perfect" />
          </label>
          <label className="block">
            <span className={ui.label}>Ca sĩ / ghi chú</span>
            <input className={ui.input} value={artist} onChange={(event) => setArtist(event.target.value)} placeholder="Ed Sheeran" />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileRef} type="file" accept="audio/mpeg,.mp3" className="sr-only" onChange={(event) => setFile(event.target.files?.[0] || null)} />
          <button type="button" className={ui.secondary} onClick={() => fileRef.current?.click()}>
            <Icon name="upload" className="h-4 w-4" /> {file ? file.name : "Chọn file MP3"}
          </button>
          <button type="button" disabled={busy} className={ui.primary} onClick={() => void add()}>
            {busy ? "Đang tải..." : "Thêm vào thư viện"}
          </button>
        </div>
      </div>

      <div className="grid gap-3">
        {tracks == null ? <p className="text-sm text-mist">Đang tải thư viện…</p> : null}
        {tracks?.length === 0 ? (
          <div className={`${ui.card} px-6 py-12 text-center text-sm text-mist`}>Chưa có bài gợi ý. Tải MP3 ở trên.</div>
        ) : null}
        {tracks?.map((track) => (
          <article key={track.id} className={`${ui.card} flex flex-col gap-3 p-4 sm:flex-row sm:items-center`}>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{track.title}</p>
              {track.artist ? <p className="text-sm text-mist">{track.artist}</p> : null}
              <audio className="mt-2 w-full max-w-md" src={musicSrc(track.storageKey)} controls preload="none" />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={ui.secondary} onClick={() => void toggle(track)}>
                {track.enabled ? "Đang hiện" : "Đang ẩn"}
              </button>
              <button type="button" className={ui.ghost} onClick={() => void remove(track)}>
                <Icon name="trash-2" className="h-4 w-4" /> Xóa
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
