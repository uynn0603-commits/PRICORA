"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type MouseEvent } from "react";
import { cn } from "@/lib/format";
import { musicSrc } from "@/lib/invitation-content";

function EqualizerIcon() {
  return (
    <span className="vb-music-eq" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

function NoteIcon() {
  return (
    <svg viewBox="0 0 24 24" className="vb-music-note h-[calc(1.05rem+2px)] w-[calc(1.05rem+2px)]" fill="currentColor" aria-hidden="true">
      <ellipse cx="8.2" cy="17.15" rx="3.4" ry="2.55" transform="rotate(-18 8.2 17.15)" />
      <path d="M11.15 16.6V5.05c0-.28.2-.5.47-.55 2.4-.4 6.2.7 7.35 3.85.18.48-.35.88-.78.7-1.85-.75-4.2-1.35-5.04-1.4V16.6c0 .22-.2.4-.45.4h-.1c-.5 0-1.45-.18-1.45-.4Z" />
      <path d="M11.6 4.7c.4 2.55 3.35 4.2 7.05 4.2.52 0 .8-.55.45-.92C16.7 5.55 13.7 3.95 11.85 3.75c-.32-.04-.5.28-.25.95Z" />
    </svg>
  );
}

export type MusicButtonHandle = { play: () => void };

// Autoplay needs a user gesture; callers should call play() from the same click that opens the invitation.
export const MusicButton = forwardRef<
  MusicButtonHandle,
  {
    url: string;
    className?: string;
    variant?: "text" | "vintage";
    visible?: boolean;
  }
>(function MusicButton({ url, className, variant = "text", visible = true }, ref) {
  const audio = useRef<HTMLAudioElement>(null);
  const stopTimer = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [progress, setProgress] = useState(0);
  const src = musicSrc(url);

  useImperativeHandle(ref, () => ({
    play: () => {
      const node = audio.current;
      if (!node) return;
      void node.play().catch(() => undefined);
    },
  }));

  useEffect(() => () => window.clearTimeout(stopTimer.current), []);

  if (!src) return null;

  const toggle = () => {
    const node = audio.current;
    if (!node) return;
    if (!node.paused) {
      if (variant === "vintage") {
        window.clearTimeout(stopTimer.current);
        setStopping(true);
        stopTimer.current = window.setTimeout(() => setStopping(false), 420);
      }
      node.pause();
      return;
    }
    setStopping(false);
    void node.play();
  };

  const syncProgress = () => {
    const node = audio.current;
    if (!node || !Number.isFinite(node.duration) || node.duration <= 0) return;
    setProgress(node.currentTime / node.duration);
  };

  const seek = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    const node = audio.current;
    if (!node || !Number.isFinite(node.duration) || node.duration <= 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / Math.max(rect.width, 1)));
    node.currentTime = ratio * node.duration;
    setProgress(ratio);
  };

  const vintage = variant === "vintage";
  const showEq = playing || stopping;
  const ring = 2 * Math.PI * 16;

  return (
    <>
      <audio
        ref={audio}
        src={src}
        loop
        preload="auto"
        onPlay={() => {
          setStopping(false);
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onTimeUpdate={syncProgress}
        onLoadedMetadata={syncProgress}
      />
      {visible ? (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={playing}
          aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}
          className={
            vintage
              ? cn("vb-music-btn", playing && "is-playing", stopping && "is-stopping", className)
              : cn(
                  "inline-flex items-center gap-2.5",
                  className ||
                    "fixed bottom-5 right-5 z-20 rounded-full border border-[#E4D8C8] bg-[#FBF7F2]/95 px-3 py-2 text-[12px] font-semibold tracking-wide text-[#2C241C] shadow-sm",
                )
          }
        >
          {vintage ? (
            <>
              <svg viewBox="0 0 36 36" className="pointer-events-none absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)] -rotate-90" aria-hidden="true">
                <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5" />
                <circle
                  cx="18"
                  cy="18"
                  r="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray={`${progress * ring} ${ring}`}
                />
              </svg>
              {showEq ? <EqualizerIcon /> : <NoteIcon />}
            </>
          ) : (
            <>
              <span>{playing ? "Tắt nhạc" : "Bật nhạc"}</span>
              <span
                role="slider"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress * 100)}
                aria-label="Thanh chạy nhạc"
                className="relative h-1 w-14 overflow-hidden rounded-full bg-current/20"
                onClick={seek}
              >
                <span className="absolute inset-y-0 left-0 bg-current" style={{ width: `${progress * 100}%` }} />
              </span>
            </>
          )}
        </button>
      ) : null}
    </>
  );
});
