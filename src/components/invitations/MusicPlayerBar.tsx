"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/format";

const DEFAULT_VOLUME = 0.2;
const SEGMENT_SECONDS = 10;
const BARS = 84;

function clock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function placeholderBars(seed: string) {
  let hash = 2166136261;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return Array.from({ length: BARS }, (_, index) => {
    hash = Math.imul(hash ^ (index + 1), 16777619);
    const noise = ((hash >>> 0) % 1000) / 1000;
    const shape = 0.35 + 0.65 * Math.sin((index / BARS) * Math.PI);
    return 0.18 + noise * shape * 0.82;
  });
}

function peaksOf(channel: Float32Array) {
  const size = Math.max(1, Math.floor(channel.length / BARS));
  const step = Math.max(1, Math.floor(size / 80));
  const peaks = new Array<number>(BARS);
  let max = 0.001;
  for (let index = 0; index < BARS; index += 1) {
    let peak = 0;
    const start = index * size;
    const end = Math.min(channel.length, start + size);
    for (let sample = start; sample < end; sample += step) peak = Math.max(peak, Math.abs(channel[sample] || 0));
    peaks[index] = peak;
    max = Math.max(max, peak);
  }
  return peaks.map((peak) => peak / max);
}

export function MusicPlayerBar({
  src,
  title,
  artist,
  onReplace,
  onRemove,
  className,
}: {
  src: string;
  title: string;
  artist?: string;
  onReplace?: () => void;
  onRemove?: () => void;
  className?: string;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const clipping = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [segmentStart, setSegmentStart] = useState(0);
  const [selecting, setSelecting] = useState(true);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [duck, setDuck] = useState(true);
  const [starred, setStarred] = useState(false);
  const [bars, setBars] = useState<number[]>(() => placeholderBars(src));
  const percent = Math.round(volume * 100);
  const heard = duck ? volume * 0.45 : volume;
  const segmentLength = duration > 0 ? Math.min(SEGMENT_SECONDS, duration) : SEGMENT_SECONDS;
  const segmentEnd = segmentStart + (duration > 0 ? segmentLength : 0);
  const played = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;
  const windowLeft = duration > 0 ? (segmentStart / duration) * 100 : 0;
  const windowWidth = duration > 0 ? (segmentLength / duration) * 100 : 8;
  const playhead = segmentLength > 0 ? clamp((time - segmentStart) / segmentLength, 0, 1) * 100 : 0;

  useEffect(() => {
    const node = audio.current;
    if (node) node.volume = heard;
  }, [heard]);

  useEffect(() => {
    clipping.current = false;
    setPlaying(false);
    setTime(0);
    setDuration(0);
    setSegmentStart(0);
    setSelecting(true);
    setBars(placeholderBars(src));
    const ctrl = new AbortController();
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch(src, { signal: ctrl.signal });
        if (!response.ok) return;
        const data = await response.arrayBuffer();
        const context = new AudioContext();
        try {
          const decoded = await context.decodeAudioData(data);
          if (!cancelled) {
            setBars(peaksOf(decoded.getChannelData(0)));
            if (Number.isFinite(decoded.duration)) setDuration((current) => (Number.isFinite(current) && current > 0 ? current : decoded.duration));
          }
        } finally {
          await context.close();
        }
      } catch {
        // Keep the placeholder waveform when the file cannot be decoded.
      }
    })();
    return () => {
      cancelled = true;
      ctrl.abort();
    };
  }, [src]);

  const rememberDuration = () => {
    const next = audio.current?.duration || 0;
    if (Number.isFinite(next) && next > 0) setDuration(next);
  };

  const place = (next: number) => {
    const start = clamp(next, 0, Math.max(0, duration - segmentLength));
    setSegmentStart(start);
    const node = audio.current;
    if (!node) return;
    if (node.paused || node.currentTime < start || node.currentTime > start + segmentLength) {
      node.currentTime = start;
      setTime(start);
    }
  };

  const playSegment = () => {
    const node = audio.current;
    if (!node || !duration) return;
    if (!node.paused) {
      clipping.current = false;
      node.pause();
      return;
    }
    const start = clamp(segmentStart, 0, Math.max(0, duration - segmentLength));
    clipping.current = true;
    node.currentTime = start;
    setTime(start);
    void node.play().catch(() => {
      clipping.current = false;
    });
  };

  const toStart = () => {
    clipping.current = false;
    setSegmentStart(0);
    const node = audio.current;
    if (!node) return;
    node.pause();
    node.currentTime = 0;
    setTime(0);
  };

  const onRailDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!selecting || !duration || event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    place(ratio * duration - segmentLength / 2);
  };

  const onWindowDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!selecting || !duration) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, start: segmentStart };
  };

  const onWindowMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    const box = rail.current;
    if (!current || !box || !duration) return;
    place(current.start + ((event.clientX - current.x) / box.clientWidth) * duration);
  };

  return (
    <div className={cn("space-y-4", className)}>
      <audio
        ref={audio}
        src={src}
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={rememberDuration}
        onDurationChange={rememberDuration}
        onTimeUpdate={() => {
          const node = audio.current;
          if (!node) return;
          const now = node.currentTime;
          const known = Number.isFinite(node.duration) && node.duration > 0 ? node.duration : duration;
          const end = segmentStart + Math.min(SEGMENT_SECONDS, known || SEGMENT_SECONDS);
          if (clipping.current && now >= end - 0.05) {
            clipping.current = false;
            node.pause();
            node.currentTime = segmentStart;
            setTime(segmentStart);
            return;
          }
          setTime(now);
        }}
        onEnded={() => setTime(0)}
      />

      <div className="flex items-start gap-3">
        <Icon name="music" className="mt-0.5 h-4 w-4 shrink-0 text-mist" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{title}</p>
          <p className="mt-0.5 text-xs text-mist">{[artist, duration ? clock(duration) : ""].filter(Boolean).join(" · ") || "Đang đọc thời lượng"}</p>
        </div>
        <button
          type="button"
          aria-pressed={starred}
          aria-label={starred ? "Bỏ yêu thích" : "Yêu thích"}
          onClick={() => setStarred((on) => !on)}
          className={cn("mt-0.5 text-mist transition hover:text-ink", starred && "text-primary")}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill={starred ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="m12 3.6 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.1 7.2 18.5l.9-5.4L4.2 9.3l5.4-.8L12 3.6Z" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onReplace}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink transition hover:bg-canvas"
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M7 7h12l-3.2-3.2M17 17H5l3.2 3.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Đổi
        </button>
        <button type="button" onClick={onRemove} className="inline-flex h-8 items-center gap-1 text-xs font-semibold text-rose-500 transition hover:text-rose-400">
          <span aria-hidden="true">×</span>
          Gỡ
        </button>
      </div>

      <div>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium text-ink">Đoạn của bản nhạc</span>
          <span className="tabular-nums text-xs text-mist">
            {selecting ? `${clock(segmentStart)} → ${clock(segmentEnd)} trên ${clock(duration)}` : `${clock(time)} / ${clock(duration)}`}
          </span>
        </div>
        <div
          ref={rail}
          onPointerDown={onRailDown}
          className="relative mt-2 flex h-16 items-center gap-px overflow-hidden rounded-2xl bg-canvas px-3"
        >
          {bars.map((amp, index) => {
            const ratio = index / BARS;
            const inside = selecting && duration > 0 && ratio >= segmentStart / duration && ratio < segmentEnd / duration;
            return (
              <span
                key={index}
                className={cn("pointer-events-none min-w-px flex-1 rounded-full", inside ? "bg-ink/80" : "bg-mist/45")}
                style={{ height: `${Math.max(12, amp * 100)}%` }}
              />
            );
          })}
          {selecting ? (
            <div
              role="presentation"
              onPointerDown={onWindowDown}
              onPointerMove={onWindowMove}
              onPointerUp={() => {
                drag.current = null;
              }}
              className="absolute top-1.5 bottom-1.5 cursor-grab touch-none rounded-full border-2 border-primary bg-primary/15 active:cursor-grabbing"
              style={{ left: `calc(${windowLeft}% + 2px)`, width: `max(18px, calc(${windowWidth}% - 4px))` }}
            >
              <span
                className="absolute top-1.5 bottom-1.5 w-0.5 -translate-x-1/2 rounded-full bg-ink"
                style={{ left: playing ? `${playhead}%` : "50%" }}
              />
            </div>
          ) : null}
        </div>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={selecting ? Math.min(segmentStart, duration || 0) : Math.min(time, duration || 0)}
          aria-label={selecting ? "Vị trí đoạn nhạc" : "Tua nhạc"}
          disabled={!duration}
          onChange={(event) => {
            const next = Number(event.target.value);
            if (selecting) place(next);
            else if (audio.current) {
              clipping.current = false;
              audio.current.currentTime = next;
              setTime(next);
            }
          }}
          className="music-volume mt-3 block disabled:cursor-default"
          style={{ ["--music-pct" as string]: `${selecting ? windowLeft : played}%` }}
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={playSegment} disabled={!duration} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink transition hover:bg-canvas disabled:opacity-40">
            {playing ? (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                <path d="M8 5.8v12.4c0 .7.8 1.1 1.4.7l9.2-6.2c.5-.4.5-1.1 0-1.4L9.4 5.1C8.8 4.7 8 5.1 8 5.8Z" />
              </svg>
            )}
            {playing ? "Tạm dừng" : "Phát đoạn này"}
          </button>
          <button
            type="button"
            aria-pressed={selecting}
            onClick={() => setSelecting((on) => !on)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition",
              selecting ? "border-primary/50 bg-primary/10 text-ink" : "border-line bg-surface text-ink hover:bg-canvas",
            )}
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="6" cy="7" r="2.1" />
              <circle cx="6" cy="17" r="2.1" />
              <path d="m8.2 8.2 9.6 8.2M8.2 15.8 17.8 7.6" strokeLinecap="round" />
            </svg>
            Chọn đoạn
          </button>
          <button type="button" onClick={toStart} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink transition hover:bg-canvas">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M20 12a8 8 0 1 1-2.2-5.5" strokeLinecap="round" />
              <path d="M20 4v5h-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Đầu bản nhạc
          </button>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-mist">
          Kéo khung sáng hoặc dùng thanh trượt — khung dài 10 giây. Bấm phát đoạn này để nghe thử đúng khoảng đã chọn.
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium text-ink">Âm lượng nhạc</span>
          <span className="tabular-nums text-mist">{percent}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={percent}
          aria-label="Âm lượng nhạc"
          onChange={(event) => setVolume(Number(event.target.value) / 100)}
          className="music-volume mt-2 block"
          style={{ ["--music-pct" as string]: `${percent}%` }}
        />
        <p className="mt-1.5 text-right text-xs text-mist">Mặc định (20%)</p>
      </div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-ink">Giảm nhạc khi có người nói</p>
          <p className="text-xs text-mist">Giúp nghe rõ từng từ.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={duck}
          aria-label="Giảm nhạc khi có người nói"
          onClick={() => setDuck((on) => !on)}
          className={cn("relative h-6 w-11 shrink-0 rounded-full transition", duck ? "bg-primary" : "bg-line")}
        >
          <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition", duck ? "left-5" : "left-0.5")} />
        </button>
      </div>
    </div>
  );
}
