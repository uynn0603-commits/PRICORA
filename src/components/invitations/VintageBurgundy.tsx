"use client";

import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { photoSrc } from "@/lib/media";
import { emptyContent, giftQrSrc, hasGiftAccount, isBlankContent, type FamilySide, type InvitationContent, type PhotoCrop } from "@/lib/invitation-content";
import { CroppedPhoto } from "./CroppedPhoto";
import { canChiYear, solarToLunar } from "@/lib/lunar";
import { VB_ASSETS } from "@/lib/vintage-burgundy-assets";
import type { Invitation, Photo } from "@/lib/types";
import { MusicButton, type MusicButtonHandle } from "./MusicButton";
import { VbAlbumSlider, type AlbumSlide } from "./VbAlbumSlider";
import { VbGiftBox, type GiftAccount } from "./VbGiftBox";
import { VbGuestbook } from "./VbGuestbook";
import type { InvitationViewProps } from "./types";
import "./vintage-burgundy.css";

function parentPair(side: FamilySide, fallback: string): string[] {
  const named = [side.fatherName, side.motherName].filter(Boolean);
  if (named.length) return named;
  return fallback
    .split("·")
    .map((part) => part.trim().replace(/^(Ông|Bà)\s+/i, ""))
    .filter(Boolean);
}

const WEEKDAYS = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];

function dateParts(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return null;
  const lunar = solarToLunar(day, month, year);
  return {
    day: String(day).padStart(2, "0"),
    month: String(month).padStart(2, "0"),
    year: String(year),
    weekday: WEEKDAYS[new Date(year, month - 1, day).getDay()],
    lunar: `Tức ngày ${lunar.day} tháng ${lunar.month}${lunar.leap ? " nhuận" : ""} năm ${canChiYear(lunar.year)}`,
  };
}

function FamilyColumn({ parents, place }: { parents: string[]; place: string }) {
  return (
    <div className="min-w-0 text-[var(--vb-ivory-light)]">
      <p className="font-playfair text-[clamp(10px,3cqw,12.5px)] text-[var(--vb-ivory-light)]/75">Ông Bà</p>
      {parents.map((name) => (
        <p key={name} className="mt-1 font-playfair text-[clamp(11.5px,3.4cqw,14px)] font-semibold leading-snug">
          {name}
        </p>
      ))}
      {place ? <p className="mt-1.5 font-lora text-[clamp(9.5px,2.6cqw,11.5px)] leading-snug text-[var(--vb-ivory-light)]/65">{place}</p> : null}
    </div>
  );
}

function googleCalendarHref(title: string, date: string, location: string): string {
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) return "";
  const start = `${year}${String(month).padStart(2, "0")}${String(day).padStart(2, "0")}`;
  const endAt = new Date(year, month - 1, day + 1);
  const end = `${endAt.getFullYear()}${String(endAt.getMonth() + 1).padStart(2, "0")}${String(endAt.getDate()).padStart(2, "0")}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${start}/${end}`,
    details: "Thiệp cưới",
  });
  if (location) params.set("location", location);
  return `https://calendar.google.com/calendar/render?${params}`;
}

function shortDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return "";
  return new Date(year, month - 1, day).toLocaleDateString("vi-VN", { day: "numeric", month: "long", year: "numeric" });
}

function dayMonth(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return "";
  return `${day}/${month}`;
}

function addMinutes(time: string, minutes: number): string {
  return minusMinutes(time, -minutes);
}

function Frame({ photo, className, alt, crop }: { photo?: Photo; className: string; alt: string; crop?: PhotoCrop | null }) {
  if (!photo) return null;
  return <CroppedPhoto src={photoSrc(photo, 1400)} alt={alt} crop={crop} className={`${className} w-full`} />;
}

function minusMinutes(time: string, minutes: number): string {
  const [hours, mins] = time.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(mins)) return "";
  const total = (hours * 60 + mins - minutes + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function PartyCalendar({ iso }: { iso: string }) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return null;
  const offset = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const total = new Date(year, month, 0).getDate();
  const cells = [...Array(offset).fill(0), ...Array.from({ length: total }, (_, index) => index + 1)];
  return (
    <div className="mx-auto w-full max-w-[330px] rounded-lg bg-[#EFE6DC] px-[clamp(0.75rem,3.5cqw,1rem)] pb-4 pt-4 text-[#4d1417]">
      <p className="text-center font-script text-[clamp(1.5rem,6.4cqw,1.9rem)] leading-tight">
        Tháng {String(month).padStart(2, "0")} / {year}
      </p>
      <div className="mt-3 grid grid-cols-7 border-b border-[#4d1417]/70 pb-2 text-center font-playfair text-[clamp(9px,2.5cqw,11px)] text-[#4d1417]/70">
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-7 text-center font-playfair text-[clamp(11px,3.1cqw,13px)]">
        {cells.map((value, index) => (
          <span key={index} className="grid h-[clamp(1.9rem,8.4cqw,2.1rem)] place-items-center">
            {value === day ? (
              <span className="vb-calendar-heart relative grid h-7 w-7 place-items-center font-semibold text-white">
                <svg viewBox="4 5 16 16" className="vb-calendar-heart-ripple absolute inset-0 h-full w-full text-[#5a1218]" aria-hidden="true">
                  <path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.65-7 9-7 9z" fill="currentColor" />
                </svg>
                <svg viewBox="4 5 16 16" className="vb-calendar-heart-icon absolute inset-0 h-full w-full text-[#5a1218]" aria-hidden="true">
                  <path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.65-7 9-7 9z" fill="currentColor" stroke="#fff" strokeWidth="0.8" />
                </svg>
                <span className="relative -mt-0.5 text-[11px]">{value}</span>
              </span>
            ) : value ? (
              value
            ) : null}
          </span>
        ))}
      </div>
    </div>
  );
}

type Venue = { key: string; side: string; name: string; address: string; mapUrl: string; when: string };

const DRESS_CODE = ["#4d1417", "#8a3a40", "#c9a14a", "#efe6dc"];

function SideTabs({
  items,
  activeKey,
  onSelect,
  dark = false,
}: {
  items: { key: string; side: string }[];
  activeKey: string;
  onSelect: (key: string) => void;
  dark?: boolean;
}) {
  if (items.length < 2) return null;
  const frame = dark ? "border-[var(--vb-ivory-light)]/30 bg-white/5" : "border-[var(--vb-burgundy)]/30 bg-white/40";
  const on = dark ? "bg-[var(--vb-ivory-light)] text-[var(--vb-burgundy)] shadow" : "bg-[var(--vb-burgundy)] text-[var(--vb-ivory-light)] shadow";
  const off = dark ? "text-[var(--vb-ivory-light)]/80 hover:bg-white/10" : "text-[var(--vb-burgundy)] hover:bg-white/60";
  return (
    <div className={`mx-auto mt-4 inline-flex rounded-full border p-1 ${frame}`} role="tablist">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          role="tab"
          aria-selected={item.key === activeKey}
          onClick={() => onSelect(item.key)}
          className={`rounded-full px-[clamp(0.9rem,4.5cqw,1.4rem)] py-1.5 font-playfair text-[clamp(11px,3.2cqw,13px)] uppercase tracking-[0.04em] transition ${
            item.key === activeKey ? on : off
          }`}
        >
          {item.side}
        </button>
      ))}
    </div>
  );
}

type ScheduleItem = { time: string; label: string; icon?: string };
type Schedule = { key: string; side: string; when: string; items: ScheduleItem[] };

/** Ăn cỗ: đón khách −30 → khai tiệc → vui chơi (+60) → kết thúc (+120). Ghi ngày nếu khác ngày lễ. */
function buildFeastSchedule(partyTime: string, partyDate = "", riteDate = ""): ScheduleItem[] {
  const dayNote = partyDate && riteDate && partyDate !== riteDate ? ` (${dayMonth(partyDate)})` : "";
  return [
    { time: minusMinutes(partyTime, 30), label: "Đón khách" },
    { time: partyTime, label: `Khai tiệc cưới${dayNote}`, icon: VB_ASSETS.timeline.camera },
    { time: addMinutes(partyTime, 60), label: "Vui chơi ca nhạc", icon: VB_ASSETS.timeline.cake },
    { time: "22:00", label: "Kết thúc tiệc cưới", icon: VB_ASSETS.timeline.cook },
  ].filter((item) => item.time);
}

/** Hai nhà: vu quy → thành hôn → kết thúc chương trình. */
function buildCeremonySchedule(ceremonyTime: string, vuQuyTime = ""): ScheduleItem[] {
  const wedding = ceremonyTime || (vuQuyTime ? addMinutes(vuQuyTime, 60) : "");
  const items: ScheduleItem[] = [];
  if (vuQuyTime) items.push({ time: vuQuyTime, label: "Lễ vu quy", icon: VB_ASSETS.timeline.camera });
  if (wedding) items.push({ time: wedding, label: "Lễ thành hôn", icon: VB_ASSETS.timeline.cake });
  if (wedding) items.push({ time: addMinutes(wedding, 30), label: "Kết thúc chương trình" });
  return items.filter((item) => item.time);
}

function ScheduleCard({ schedules }: { schedules: Schedule[] }) {
  const [activeKey, setActiveKey] = useState(schedules[0]?.key);
  const schedule = schedules.find((item) => item.key === activeKey) || schedules[0];
  if (!schedule) return null;
  return (
    <div className="text-center text-[var(--vb-ivory-light)]">
      <h2 className="font-playfair text-[clamp(13px,4cqw,16px)] font-semibold uppercase tracking-[0.04em]">Lịch trình ngày cưới</h2>
      <SideTabs items={schedules} activeKey={schedule.key} onSelect={setActiveKey} dark />
      <div key={schedule.key} className="vb-venue-panel">
        {schedule.when ? (
          <p className="mt-3 font-playfair text-[clamp(10px,2.9cqw,12.5px)] uppercase tracking-[0.06em] text-[var(--vb-ivory-light)]/65">{schedule.when}</p>
        ) : null}
        <ol className="relative mx-auto mt-[clamp(1rem,5cqw,1.5rem)] w-full max-w-[19rem]">
          <span className="absolute bottom-[1.1rem] left-[42%] top-[1.1rem] w-px bg-[var(--vb-ivory-light)]/35" aria-hidden="true" />
          {schedule.items.map((item) => (
            <li key={`${item.time}-${item.label}`} className="relative grid min-h-[clamp(3rem,13cqw,3.6rem)] grid-cols-[20%_22%_auto_1fr] items-center py-1">
              <span className="flex justify-center">
                {item.icon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.icon} alt="" className="h-[clamp(1.6rem,7.5cqw,2.1rem)] w-auto object-contain" />
                ) : null}
              </span>
              <span className="pr-[clamp(0.6rem,3.5cqw,1.1rem)] text-right font-playfair text-[clamp(12px,3.6cqw,15px)] font-semibold">{item.time}</span>
              <span className="relative z-[1] -ml-[5px] h-[11px] w-[11px] rounded-full border-2 border-[#4d1417] bg-[var(--vb-ivory-light)] ring-1 ring-[var(--vb-ivory-light)]/70" />
              <span className="pl-[clamp(0.9rem,5cqw,1.5rem)] text-left font-playfair text-[clamp(11.5px,3.4cqw,14px)] leading-snug text-[var(--vb-ivory-light)]/85">{item.label}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function VenueSection({ venues }: { venues: Venue[] }) {
  const [activeKey, setActiveKey] = useState(venues[0]?.key);
  const venue = venues.find((item) => item.key === activeKey) || venues[0];
  if (!venue) return null;
  const query = [venue.name, venue.address].filter(Boolean).join(", ");
  const embed = query ? `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed` : "";
  const directions = query
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`
    : venue.mapUrl.startsWith("https://")
      ? venue.mapUrl
      : "";

  return (
    <div className="text-center">
      <h2 className="font-playfair text-[clamp(13px,4cqw,16px)] font-semibold uppercase tracking-[0.04em] text-[var(--vb-burgundy)]">
        Tiệc cưới sẽ tổ chức tại
      </h2>
      <SideTabs items={venues} activeKey={venue.key} onSelect={setActiveKey} />
      <div key={venue.key} className="vb-venue-panel">
        {venue.name ? (
          <p className="mt-4 font-playfair text-[clamp(14px,4.4cqw,18px)] font-semibold text-[var(--vb-text-primary)]">{venue.name}</p>
        ) : null}
        {venue.address ? (
          <p className="mx-auto mt-1.5 max-w-[30rem] font-playfair text-[clamp(11.5px,3.4cqw,14px)] leading-[1.7] text-[var(--vb-burgundy)]/85">{venue.address}</p>
        ) : null}
        {venue.when ? (
          <p className="mt-1.5 font-playfair text-[clamp(10.5px,3cqw,12.5px)] uppercase tracking-[0.06em] text-[var(--vb-text-secondary)]">{venue.when}</p>
        ) : null}
        {embed ? (
          <div className="mt-[clamp(1rem,5cqw,1.5rem)] overflow-hidden rounded-md border border-[var(--vb-burgundy)]/15 shadow-[0_10px_24px_rgb(77_20_23/0.12)]">
            <iframe
              title={`Bản đồ ${venue.name || venue.address}`}
              src={embed}
              className="block aspect-[3/2] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        ) : null}
        {directions ? (
          <a
            href={directions}
            target="_blank"
            rel="noreferrer"
            className="mt-[clamp(1rem,5cqw,1.4rem)] inline-flex items-center gap-2 font-playfair text-[clamp(12px,3.5cqw,14.5px)] font-semibold text-[var(--vb-burgundy)] transition hover:opacity-75"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 3 3 10.5l7.5 3L13.5 21z" />
            </svg>
            Chỉ đường
          </a>
        ) : null}
      </div>
    </div>
  );
}

type FallingHeart = {
  left: string;
  delay: string;
  duration: string;
  size: number;
  color: string;
  rotate: number;
  peak: number;
};

const COVER_FALLING_HEARTS: FallingHeart[] = [
  { left: "4%", delay: "0s", duration: "14s", size: 16, color: "#f0c4b8", rotate: -8, peak: 0.5 },
  { left: "11%", delay: "2.4s", duration: "16s", size: 11, color: "#b99a72", rotate: 12, peak: 0.42 },
  { left: "18%", delay: "5.1s", duration: "13s", size: 20, color: "#ffc8d4", rotate: -14, peak: 0.55 },
  { left: "25%", delay: "1.2s", duration: "15s", size: 9, color: "#dfc4bc", rotate: 6, peak: 0.38 },
  { left: "32%", delay: "7s", duration: "17s", size: 14, color: "#e8a0a8", rotate: -20, peak: 0.48 },
  { left: "39%", delay: "3.6s", duration: "12s", size: 12, color: "#fff0e8", rotate: 10, peak: 0.35 },
  { left: "46%", delay: "0.8s", duration: "18s", size: 22, color: "#c4707a", rotate: -6, peak: 0.52 },
  { left: "53%", delay: "9.2s", duration: "14s", size: 10, color: "#b99a72", rotate: 18, peak: 0.4 },
  { left: "60%", delay: "4.4s", duration: "16s", size: 17, color: "#f5b0a8", rotate: -16, peak: 0.5 },
  { left: "67%", delay: "6.8s", duration: "13s", size: 8, color: "#e8cfc8", rotate: 4, peak: 0.36 },
  { left: "74%", delay: "2s", duration: "15s", size: 19, color: "#9e4a52", rotate: -10, peak: 0.45 },
  { left: "81%", delay: "8.4s", duration: "17s", size: 13, color: "#ffd4dc", rotate: 14, peak: 0.48 },
  { left: "88%", delay: "5.6s", duration: "12s", size: 15, color: "#b99a72", rotate: -22, peak: 0.44 },
  { left: "95%", delay: "10.5s", duration: "16s", size: 10, color: "#f0c4b8", rotate: 8, peak: 0.4 },
  { left: "8%", delay: "11s", duration: "15s", size: 12, color: "#ffc8d4", rotate: -4, peak: 0.42 },
  { left: "22%", delay: "8s", duration: "14s", size: 18, color: "#dfc4bc", rotate: 16, peak: 0.46 },
  { left: "36%", delay: "12.2s", duration: "17s", size: 9, color: "#e8a0a8", rotate: -12, peak: 0.38 },
  { left: "48%", delay: "6.2s", duration: "13s", size: 21, color: "#fff5ee", rotate: 6, peak: 0.5 },
  { left: "58%", delay: "13.5s", duration: "16s", size: 11, color: "#c4707a", rotate: -18, peak: 0.43 },
  { left: "70%", delay: "1.6s", duration: "18s", size: 14, color: "#b99a72", rotate: 20, peak: 0.47 },
  { left: "84%", delay: "9.8s", duration: "14s", size: 16, color: "#f5b0a8", rotate: -8, peak: 0.49 },
  { left: "15%", delay: "14s", duration: "15s", size: 10, color: "#9e4a52", rotate: 12, peak: 0.37 },
  { left: "42%", delay: "10.2s", duration: "12s", size: 13, color: "#ffd4dc", rotate: -14, peak: 0.45 },
  { left: "64%", delay: "3.2s", duration: "17s", size: 17, color: "#e8cfc8", rotate: 10, peak: 0.48 },
  { left: "92%", delay: "7.4s", duration: "13s", size: 12, color: "#f0c4b8", rotate: -6, peak: 0.41 },
  { left: "28%", delay: "15s", duration: "16s", size: 8, color: "#b99a72", rotate: 22, peak: 0.34 },
  { left: "76%", delay: "11.8s", duration: "15s", size: 20, color: "#ffc8d4", rotate: -10, peak: 0.52 },
];

function CoverFallingHearts() {
  return (
    <div className="vb-cover-fall pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {COVER_FALLING_HEARTS.map((heart, index) => (
        <span
          key={index}
          className="vb-cover-fall-heart"
          style={
            {
              left: heart.left,
              animationDelay: heart.delay,
              animationDuration: heart.duration,
              fontSize: `${heart.size}px`,
              color: heart.color,
              ["--vb-heart-rot" as string]: `${heart.rotate}deg`,
              ["--vb-heart-peak" as string]: String(heart.peak),
            } as CSSProperties
          }
        >
          ♥
        </span>
      ))}
    </div>
  );
}

function CoverSpray({ mirrored = false }: { mirrored?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={VB_ASSETS.flowerCluster}
      alt=""
      className={`vb-cover-spray ${mirrored ? "vb-cover-spray-r" : "vb-cover-spray-l"}`}
    />
  );
}

function CoverOrnament() {
  return (
    <span className="mx-auto mt-2 flex items-center gap-2.5 text-[var(--vb-rose-brown)] @xl:mt-3" aria-hidden="true">
      <span className="h-px w-9 bg-current opacity-70" />
      <span className="font-cormorant text-[13px] leading-none">❦</span>
      <span className="h-px w-9 bg-current opacity-70" />
    </span>
  );
}

function Cover({
  groomName,
  brideName,
  dateLabel,
  onOpen,
}: {
  groomName: string;
  brideName: string;
  dateLabel: string;
  onOpen: () => void;
}) {
  return (
    <section className="vb-cover @container relative grid h-full min-h-0 w-full min-w-0 flex-1 place-items-center overflow-x-hidden px-4 py-6 @xl:px-8 @xl:py-10">
      <CoverFallingHearts />

      <div className="vb-cover-stage relative z-10 w-full max-w-[22.5rem] @xl:w-[min(92cqw,32.5rem)] @xl:max-w-none">
        <div className="vb-cover-card relative mx-auto aspect-[6/7] w-full overflow-hidden rounded-lg @xl:aspect-[26/21] shadow-[0_24px_60px_rgb(24_4_6/0.5)]">
          <CoverSpray />
          <CoverSpray mirrored />

          <div className="relative z-10 flex h-full flex-col items-center justify-between px-[10%] pb-9 pt-6 text-center @xl:justify-center @xl:px-[24%] @xl:py-8">
            <span
              className="vb-cover-badge grid h-[calc(clamp(2.35rem,9cqw,2.85rem)+2px)] w-[calc(clamp(2.35rem,9cqw,2.85rem)+2px)] shrink-0 place-items-center rounded-full bg-[var(--vb-burgundy)] text-[var(--vb-ivory-light)]"
              aria-hidden="true"
            >
              <svg viewBox="4 5 16 16" className="h-[46%] w-[46%]" fill="currentColor">
                <path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.65-7 9-7 9z" />
              </svg>
            </span>

            <div className="flex flex-col items-center">
              <h1 className="mt-2 font-cormorant text-[clamp(1.9rem,8.6cqw,2.55rem)] font-normal leading-[1.02] text-[var(--vb-text-primary)] @xl:mt-4">
                <span className="block whitespace-nowrap">{groomName}</span>
                <span className="block py-0.5 text-[0.55em] font-semibold leading-[1.1]">&</span>
                <span className="block whitespace-nowrap">{brideName}</span>
              </h1>

              <CoverOrnament />

              {dateLabel ? (
                <p className="mt-1.5 whitespace-nowrap font-lora text-[clamp(0.98rem,3.9cqw,1.2rem)] text-[var(--vb-text-secondary)] @xl:mt-2">{dateLabel}</p>
              ) : null}

              <p className="mt-2 font-lora text-[clamp(0.98rem,3.9cqw,1.2rem)] text-[var(--vb-rose-brown)] @xl:mt-3">Thân Mời</p>
            </div>

            <button type="button" className="vb-btn-cover vb-btn-cover-pulse mt-2 w-auto shrink-0 text-[1.05rem] @xl:mt-6" onClick={onOpen}>
              Mở thiệp
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function resolveContent(invitation: Invitation): InvitationContent {
  const raw = invitation.content;
  if (!raw) return emptyContent();
  if (!isBlankContent(raw)) return raw;
  return { ...emptyContent(), photoCrops: raw.photoCrops || {} };
}

export function VintageBurgundy({
  invitation,
  photos,
  preview = false,
  entranceRevealed,
  onEntranceReveal,
  hideMusicButton = false,
}: InvitationViewProps) {
  const entranceControlled = entranceRevealed !== undefined;
  const [openLocal, setOpenLocal] = useState(false);
  const open = entranceControlled ? entranceRevealed : openLocal;
  const musicRef = useRef<MusicButtonHandle>(null);
  const revealInvitation = () => {
    if (entranceControlled) onEntranceReveal?.();
    else setOpenLocal(true);
    musicRef.current?.play();
  };
  const content = resolveContent(invitation);
  const byId = useMemo(() => new Map(photos.map((photo) => [photo.id, photo])), [photos]);
  const photoOf = (id: string) => (id ? byId.get(id) : undefined);

  const crops = content.photoCrops || {};
  const names = `${invitation.groomName} & ${invitation.brideName}`;
  const weddingDate = invitation.weddingDate || content.calendarHighlightDate || content.events[0]?.date || "";
  const dateText = weddingDate ? shortDate(weddingDate) : "";
  const dateLabel = dateText ? dateText.charAt(0).toUpperCase() + dateText.slice(1) : "";
  const hero = photoOf(content.coverImageId) || photos[0];
  const galleryPhotos =
    content.photos.length && !isBlankContent(content)
      ? content.photos.filter((item) => item.visible).flatMap((item) => {
          const photo = photoOf(item.photoId);
          return photo ? [{ photo, caption: item.caption }] : [];
        })
      : photos.slice(hero ? 1 : 0).map((photo) => ({ photo, caption: "" }));
  const albumSlides: AlbumSlide[] = galleryPhotos.length
    ? galleryPhotos.map(({ photo, caption }) => ({ key: photo.id, src: photoSrc(photo, 1000), alt: caption || photo.name, crop: crops[photo.id] }))
    : preview
      ? VB_ASSETS.sampleAlbum.map((src, index) => ({ key: src, src, alt: `Ảnh cưới mẫu ${index + 1}` }))
      : [];

  const groomParentPair = parentPair(content.groomFamily, invitation.groomParents);
  const brideParentPair = parentPair(content.brideFamily, invitation.brideParents);
  const events = content.events.filter((event) => event.name || event.venueName || event.date || event.venueAddress);
  const ceremonyEvent = content.events.find((event) => event.type === "ceremony");
  const vuQuyEvent = content.events.find((event) => event.type === "vu-quy");
  const brideHouseRite = content.houseMode === "split" && Boolean(vuQuyEvent) && (content.viewHouse === "bride" || !ceremonyEvent);
  const riteEvent = brideHouseRite ? vuQuyEvent : ceremonyEvent || events[0];
  const riteVenue = riteEvent?.venueName || invitation.venue || "Tư gia";
  const riteTime = riteEvent?.startTime || (brideHouseRite ? "" : invitation.weddingTime || events[0]?.startTime || "");
  const riteDate = riteEvent?.date || (brideHouseRite ? "" : weddingDate);
  const riteParts = riteDate ? dateParts(riteDate) : null;
  const venueName = invitation.venue || events[0]?.venueName || "";
  const venueAddress = invitation.address || events[0]?.venueAddress || "";
  const partyEvent = events.find((event) => ["groom-party", "bride-party", "reception"].includes(event.type));
  const partyDate = partyEvent?.date || weddingDate;
  const partyParts = partyDate ? dateParts(partyDate) : null;
  const ceremonyTime = invitation.weddingTime || ceremonyEvent?.startTime || "";
  const partyTime = partyEvent?.startTime || ceremonyTime;
  const welcomeTime = partyTime ? minusMinutes(partyTime, 30) : "";
  const partyVenueName = partyEvent?.venueName || venueName;
  const partyVenueAddress = partyEvent?.venueAddress || venueAddress;
  const partyCalendarHref = partyDate
    ? googleCalendarHref(`Tiệc cưới ${names}`, partyDate, [partyVenueName, partyVenueAddress].filter(Boolean).join(", "))
    : "";
  const toVenue = (event: (typeof events)[number], side: string): Venue => {
    const place = content.places.find((item) => item.eventId === event.id);
    return {
      key: event.id,
      side,
      name: event.venueName || place?.name || "",
      address: event.venueAddress || place?.address || "",
      mapUrl: event.mapUrl || place?.mapUrl || "",
      when: [event.startTime, event.date ? dateParts(event.date)?.weekday : "", event.date ? shortDate(event.date) : ""].filter(Boolean).join(" · "),
    };
  };
  const hasPlace = (event: (typeof events)[number]) => Boolean(event.venueName || event.venueAddress || event.mapUrl);
  const hasGroomParty = events.some((event) => event.type === "groom-party");
  const hasBrideParty = events.some((event) => event.type === "bride-party");
  const groomPlace =
    events.find((event) => event.type === "groom-party" && hasPlace(event)) ||
    (!hasBrideParty ? events.find((event) => event.type === "ceremony" && hasPlace(event)) : undefined);
  const bridePlace =
    events.find((event) => event.type === "bride-party" && hasPlace(event)) ||
    (!hasGroomParty ? events.find((event) => event.type === "vu-quy" && hasPlace(event)) : undefined);
  const sideVenues = [
    ...(groomPlace ? [toVenue(groomPlace, "Nhà trai")] : []),
    ...(bridePlace ? [toVenue(bridePlace, "Nhà gái")] : []),
  ].filter((venue) => venue.name || venue.address || venue.mapUrl);
  const fallbackVenue: Venue | null =
    partyVenueName || partyVenueAddress || invitation.mapUrl
      ? { key: "main", side: "Tiệc cưới", name: partyVenueName, address: partyVenueAddress, mapUrl: partyEvent?.mapUrl || invitation.mapUrl || "", when: "" }
      : null;
  const venues = sideVenues.length ? sideVenues : fallbackVenue ? [fallbackVenue] : [];
  const eventWhen = (event: (typeof events)[number]) =>
    event.date ? [dateParts(event.date)?.weekday, shortDate(event.date)].filter(Boolean).join(" · ") : "";
  const feastEvents = [
    ...events.filter((event) => event.type === "groom-party" && event.startTime),
    ...events.filter((event) => event.type === "bride-party" && event.startTime),
  ];
  const timedCeremony = events.find((event) => event.type === "ceremony" && event.startTime);
  const timedVuQuy = events.find((event) => event.type === "vu-quy" && event.startTime);
  const scheduleRiteDate = timedCeremony?.date || timedVuQuy?.date || invitation.weddingDate || "";
  const sideSchedules: Schedule[] = [];
  for (const feastEvent of feastEvents) {
    sideSchedules.push({
      key: feastEvent.id,
      side: feastEvent.type === "bride-party" ? "Ăn cỗ nhà gái" : "Ăn cỗ nhà trai",
      when: eventWhen(feastEvent),
      items: buildFeastSchedule(feastEvent.startTime, feastEvent.date, scheduleRiteDate),
    });
  }
  if (timedCeremony || timedVuQuy) {
    const rite = timedCeremony || timedVuQuy!;
    sideSchedules.push({
      key: `rite-${rite.id}`,
      side: "Lễ thành hôn",
      when: eventWhen(rite),
      items: buildCeremonySchedule(timedCeremony?.startTime || "", timedVuQuy?.startTime || ""),
    });
  }
  const schedules: Schedule[] = sideSchedules.length
    ? sideSchedules
    : partyTime
      ? [{ key: "main", side: "Tiệc cưới", when: "", items: buildFeastSchedule(partyTime, invitation.weddingDate, invitation.weddingDate) }]
      : [];
  const giftAccounts: GiftAccount[] = [
    { key: "groom", role: "Chú rể", name: invitation.groomName, side: content.groomFamily },
    { key: "bride", role: "Cô dâu", name: invitation.brideName, side: content.brideFamily },
  ]
    .filter(({ side }) => hasGiftAccount(side))
    .map(({ side, ...rest }) => ({
      ...rest,
      bankId: side.bankId,
      bankAccount: side.bankAccount,
      bankHolder: side.bankHolder,
      qrImage: giftQrSrc(side.bankQrKey),
    }));
  const scrollToGuestbook = () => document.getElementById("vb-guestbook")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const musicClass = preview
    ? "sticky bottom-4 z-30 ml-auto mr-4 mt-4"
    : "fixed bottom-5 right-5 z-30";

  return (
    <article
      className={`vb-theme relative mx-auto flex w-full min-w-0 flex-col ${
        open
          ? "min-h-screen max-w-[520px]"
          : preview
            ? "vb-cover-shell h-full min-h-full max-w-none"
            : "vb-cover-shell min-h-[100dvh] max-w-none"
      }`}
    >
      {preview ? (
        <p
          className={`z-20 bg-[var(--vb-burgundy)] px-4 py-2 text-center font-lora text-xs font-medium text-[var(--vb-ivory-light)] ${
            open ? "" : "absolute inset-x-0 top-0"
          }`}
        >
          Bản xem trước. Khách chỉ mở được thiệp sau khi xuất bản.
        </p>
      ) : null}

      {!open ? (
        <Cover groomName={invitation.groomName} brideName={invitation.brideName} dateLabel={dateLabel} onOpen={revealInvitation} />
      ) : null}

      {open ? (
        <div className="vb-paper @container relative overflow-hidden">
          <header className="relative px-6 pt-[clamp(2.75rem,12cqw,4rem)] text-center">
            <p className="font-playfair text-[clamp(11px,3.3cqw,14px)] uppercase tracking-[0.32em] text-[var(--vb-burgundy)]">Save the date</p>
          </header>

          <section className="relative px-5 pb-[clamp(2.75rem,12cqw,4rem)] pt-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={VB_ASSETS.castle} alt="" className="vb-castle-watermark absolute bottom-0 left-1/2 z-0 w-[150%] max-w-none -translate-x-1/2" />
            <div className="relative z-[1] mx-auto aspect-[4/5] w-[68%] max-w-[260px]">
              <div className="absolute inset-x-[3%] bottom-[2%] top-[45%] z-[1] bg-[#441217]" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={VB_ASSETS.envelopeBackground} alt="" className="vb-envelope-back absolute inset-x-0 bottom-0 z-[1] w-full" />

              <div className="vb-envelope-float vb-envelope-float-flower absolute left-[2%] top-[13%] z-[2] h-[62%]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={VB_ASSETS.flowerCluster} alt="" className="pointer-events-none h-full w-auto max-w-none -rotate-[10deg] object-contain" />
              </div>

              {hero || preview ? (
                <div className="vb-envelope-float vb-envelope-float-photo absolute left-[30%] top-[15%] z-[2] w-[60%]">
                  <div className="vb-envelope-photo rotate-[6deg] bg-white p-[3%] pb-[4%]">
                    {hero ? (
                      <Frame photo={hero} alt={names} crop={crops[hero.id]} className="aspect-[4/5]" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={VB_ASSETS.samplePortrait} alt={names} className="aspect-[4/5] w-full object-cover object-top" />
                    )}
                  </div>
                </div>
              ) : null}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={VB_ASSETS.envelopeCover} alt="" className="absolute inset-x-0 bottom-0 z-[3] w-full drop-shadow-[0_14px_22px_rgb(77_20_23/0.22)]" />
            </div>
            <div className="relative z-[1] mt-[clamp(2.75rem,12cqw,4rem)] text-center">
              <h1 className="relative font-cormorant text-[clamp(2.1rem,11cqw,3.1rem)] font-normal leading-[1.3] text-[var(--vb-text-primary)]">
                <span
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-[30%] -translate-y-1/2 font-cormorant text-[1.55em] italic leading-none text-[var(--vb-antique-gold)] opacity-25"
                  aria-hidden="true"
                >
                  &
                </span>
                <span className="relative block">{invitation.groomName}</span>
                <span className="relative block">{invitation.brideName}</span>
              </h1>
            </div>
          </section>

          <section className="relative px-6 pb-[clamp(3.5rem,15cqw,5rem)] @md:px-14">
            <div className="relative">
              <VbCard className="vb-card-dark relative overflow-hidden px-[clamp(1.1rem,6cqw,2rem)] pb-9 pt-8 text-center">
                <p className="font-playfair text-[clamp(13px,4cqw,16px)] font-semibold uppercase tracking-[0.04em] text-[var(--vb-ivory-light)]">Thông tin lễ cưới</p>

                <div className="mt-5 grid grid-cols-[1fr_auto_1fr] gap-[clamp(0.5rem,3cqw,1rem)]">
                  <FamilyColumn parents={groomParentPair} place={content.groomFamily.familyAddress || content.groomFamily.hometown} />
                  <span className="w-px bg-[var(--vb-ivory-light)]/25" aria-hidden="true" />
                  <FamilyColumn parents={brideParentPair} place={content.brideFamily.familyAddress || content.brideFamily.hometown} />
                </div>

                <p className="mt-7 font-playfair text-[clamp(12px,3.6cqw,15px)] uppercase leading-[1.7] text-[var(--vb-ivory-light)]/90">
                  Trân trọng báo tin
                  <br />
                  {brideHouseRite ? "lễ vu quy của con chúng tôi" : "lễ thành hôn của con chúng tôi"}
                </p>

                <p className="mt-6 font-cormorant text-[clamp(1.7rem,8.4cqw,2.4rem)] leading-tight text-[var(--vb-ivory-light)]">{invitation.groomName}</p>
                <p className="my-4 font-cormorant text-[clamp(1.4rem,6.6cqw,1.9rem)] italic leading-none text-[var(--vb-ivory-light)]/90">&</p>
                <p className="font-cormorant text-[clamp(1.7rem,8.4cqw,2.4rem)] leading-tight text-[var(--vb-ivory-light)]">{invitation.brideName}</p>

                <p className="mt-7 font-playfair text-[clamp(12px,3.6cqw,15px)] uppercase leading-[1.7] text-[var(--vb-ivory-light)]/80">
                  {brideHouseRite ? "Lễ vu quy được cử hành tại" : "Lễ thành hôn được cử hành tại"}
                  <br />
                  {riteVenue}
                </p>

                {riteParts ? (
                  <>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-1 font-playfair text-[clamp(10px,3cqw,12.5px)] uppercase tracking-[0.06em] text-[var(--vb-ivory-light)]/80">
                      {riteTime ? <span>Vào lúc {riteTime}</span> : null}
                      <span>{riteParts.weekday}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-center gap-3 text-[var(--vb-ivory-light)]">
                      <span className="font-playfair text-[clamp(1.75rem,8cqw,2.4rem)] leading-none">{riteParts.day}</span>
                      <span className="h-[2.4em] w-px bg-[var(--vb-ivory-light)]/40 text-[clamp(12px,3.4cqw,14px)]" aria-hidden="true" />
                      <span className="text-left font-playfair text-[clamp(11px,3.4cqw,14px)] uppercase leading-[1.6]">
                        Tháng {riteParts.month}
                        <br />
                        {riteParts.year}
                      </span>
                    </div>
                    <p className="mt-4 font-playfair text-[clamp(10px,2.9cqw,12.5px)] uppercase tracking-[0.06em] text-[var(--vb-ivory-light)]/65">({riteParts.lunar})</p>
                  </>
                ) : null}
              </VbCard>

              <div className="vb-envelope-float vb-envelope-float-flower pointer-events-none absolute -right-[11%] top-[20%] z-[2] h-[40%] @md:-right-[12%] @md:h-[46%]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={VB_ASSETS.flowerCluster} alt="" className="h-full w-auto max-w-none object-contain" />
              </div>
            </div>
          </section>

          {albumSlides.length > 0 ? (
            <section className="relative overflow-hidden pb-[clamp(3.5rem,15cqw,5rem)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={VB_ASSETS.castle} alt="" className="vb-castle-watermark absolute left-1/2 top-0 z-0 w-[150%] max-w-none -translate-x-1/2" />
              <h2 className="relative z-[1] mb-[clamp(0.75rem,4cqw,1.25rem)] text-center font-playfair text-[clamp(1.1rem,5cqw,1.4rem)] font-semibold uppercase tracking-[0.04em] text-[var(--vb-burgundy)]">
                Album ảnh
              </h2>
              <div className="relative z-[1]">
                <VbAlbumSlider slides={albumSlides} />
              </div>
            </section>
          ) : null}

          {partyParts ? (
            <section className="relative px-6 pb-[clamp(3.5rem,15cqw,5rem)] @md:px-14">
              <div className="relative">
                <VbCard className="vb-card-dark relative overflow-hidden px-[clamp(1.1rem,6cqw,2rem)] pb-8 pt-8 text-center text-[var(--vb-ivory-light)]">
                  <p className="font-playfair text-[clamp(13px,4cqw,16px)] font-semibold uppercase tracking-[0.04em]">Thông tin tiệc cưới</p>
                  <p className="mt-[clamp(1rem,5cqw,1.5rem)] font-playfair text-[clamp(12px,3.6cqw,15px)] uppercase leading-[1.6] text-[var(--vb-ivory-light)]/90">
                    Tiệc cưới sẽ diễn ra vào lúc:
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-1 font-playfair text-[clamp(10px,3cqw,12.5px)] uppercase tracking-[0.06em] text-[var(--vb-ivory-light)]/80">
                    {partyTime ? <span>{partyTime}</span> : null}
                    <span>{partyParts.weekday}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-center gap-3">
                    <span className="font-playfair text-[clamp(1.75rem,8cqw,2.4rem)] leading-none">{partyParts.day}</span>
                    <span className="h-[2.4em] w-px bg-[var(--vb-ivory-light)]/40 text-[clamp(12px,3.4cqw,14px)]" aria-hidden="true" />
                    <span className="text-left font-playfair text-[clamp(11px,3.4cqw,14px)] uppercase leading-[1.6]">
                      Tháng {partyParts.month}
                      <br />
                      <span className="text-[1.3em]">{partyParts.year}</span>
                    </span>
                  </div>
                  <p className="mt-4 font-playfair text-[clamp(10px,2.9cqw,12.5px)] uppercase tracking-[0.06em] text-[var(--vb-ivory-light)]/65">({partyParts.lunar})</p>

                  {partyTime ? (
                    <div className="mt-[clamp(1.25rem,6cqw,1.75rem)] flex justify-center gap-[clamp(1.75rem,8cqw,2.5rem)] font-playfair">
                      {welcomeTime ? (
                        <div>
                          <p className="text-[clamp(9.5px,2.7cqw,11.5px)] font-semibold uppercase tracking-[0.04em] text-[var(--vb-ivory-light)]/70">Đón khách</p>
                          <p className="mt-1 text-[clamp(14px,4.4cqw,18px)] font-semibold">{welcomeTime}</p>
                        </div>
                      ) : null}
                      <div>
                        <p className="text-[clamp(9.5px,2.7cqw,11.5px)] font-semibold uppercase tracking-[0.04em] text-[var(--vb-ivory-light)]/70">Khai tiệc</p>
                        <p className="mt-1 text-[clamp(14px,4.4cqw,18px)] font-semibold">{partyTime}</p>
                      </div>
                    </div>
                  ) : null}

                  {content.calendarEnabled !== false ? (
                    <div className="mt-[clamp(1.5rem,7cqw,2.25rem)]">
                      <PartyCalendar iso={partyDate} />
                    </div>
                  ) : null}

                  {partyCalendarHref ? (
                    <a
                      href={partyCalendarHref}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-6 inline-block border-b border-[var(--vb-ivory-light)]/80 pb-0.5 font-playfair text-[clamp(11.5px,3.3cqw,13.5px)] font-semibold"
                    >
                      Thêm vào lịch
                    </a>
                  ) : null}
                  <div>
                    <button type="button" onClick={scrollToGuestbook} className="vb-btn-wish mt-6">
                      <svg viewBox="0 0 24 24" className="h-[1.05em] w-[1.05em]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" />
                        <path d="m13.5 6.5 4 4" />
                      </svg>
                      Gửi lời chúc
                    </button>
                  </div>
                </VbCard>

                <div className="vb-envelope-float vb-envelope-float-flower pointer-events-none absolute -left-[11%] top-[14%] z-[2] h-[30%] @md:-left-[12%] @md:h-[34%]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={VB_ASSETS.flowerCluster} alt="" className="h-full w-auto max-w-none -scale-x-100 object-contain" />
                </div>
              </div>
            </section>
          ) : null}

          <section className="relative overflow-hidden px-6 pb-[clamp(3.5rem,15cqw,5rem)] @md:px-12">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={VB_ASSETS.castle} alt="" className="vb-castle-watermark absolute bottom-0 left-1/2 z-0 w-[150%] max-w-none -translate-x-1/2" />
            <div className="relative z-[1]">
              {venues.length ? <VenueSection venues={venues} /> : null}

              <div className={venues.length ? "mt-[clamp(3rem,13cqw,4.25rem)] text-center" : "text-center"}>
                <h2 className="font-playfair text-[clamp(15px,4.8cqw,19px)] font-semibold uppercase tracking-[0.04em] text-[var(--vb-burgundy)]">Dress code</h2>
                <p className="mt-2 font-playfair text-[clamp(11.5px,3.4cqw,14px)] text-[var(--vb-text-secondary)]">Trang phục dự tiệc</p>
                <div className="mt-[clamp(1rem,5cqw,1.4rem)] flex justify-center gap-[clamp(0.9rem,5cqw,1.5rem)]">
                  {DRESS_CODE.map((color) => (
                    <span
                      key={color}
                      className="h-[clamp(2.4rem,11cqw,2.8rem)] w-[clamp(2.4rem,11cqw,2.8rem)] rounded-full border border-black/10 shadow-[0_6px_14px_rgb(77_20_23/0.18)]"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>

          {schedules.length ? (
            <section className="relative px-6 pb-[clamp(3.5rem,15cqw,5rem)] @md:px-14">
              <div className="relative">
                <VbCard className="vb-card-dark relative overflow-hidden px-[clamp(1rem,5cqw,2rem)] pb-[clamp(1.25rem,5cqw,1.75rem)] pt-8">
                  <ScheduleCard schedules={schedules} />
                </VbCard>
                <div className="vb-envelope-float vb-envelope-float-flower pointer-events-none absolute -right-[11%] top-[14%] z-[2] h-[54%] max-h-[22rem] @md:-right-[12%] @md:top-[12%] @md:h-[62%]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={VB_ASSETS.flowerCluster} alt="" className="h-full w-auto max-w-none object-contain" />
                </div>
              </div>
            </section>
          ) : null}

          <section id="vb-guestbook" className="relative scroll-mt-6 px-6 pb-[clamp(3.5rem,15cqw,5rem)] @md:px-14">
            <VbGuestbook invitationId={invitation.id} preview={Boolean(preview)} />
          </section>

          {giftAccounts.length || preview ? (
            <section className="relative overflow-hidden px-6 pb-[clamp(3.5rem,15cqw,5rem)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={VB_ASSETS.castle} alt="" className="vb-castle-watermark absolute left-1/2 top-0 z-0 w-[150%] max-w-none -translate-x-1/2" />
              <div className="relative z-[1]">
                <VbGiftBox accounts={giftAccounts} />
                <p className="mx-auto mt-[clamp(1.75rem,8cqw,2.5rem)] max-w-[26rem] text-center font-playfair text-[clamp(12px,3.5cqw,14.5px)] leading-relaxed text-[#4d1417]">
                  Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!
                </p>
              </div>
            </section>
          ) : null}

          <p className="pb-12 text-center font-playfair text-[clamp(11px,3cqw,12.5px)] tracking-[0.12em] text-[var(--vb-text-secondary)]">© PICORA</p>
        </div>
      ) : null}

      {hideMusicButton ? null : (
        <MusicButton ref={musicRef} url={invitation.musicUrl} variant="vintage" visible={open} className={musicClass} />
      )}
    </article>
  );
}

function VbCard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={className}>{children}</div>;
}