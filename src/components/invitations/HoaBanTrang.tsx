"use client";

import { useRef, useState, type CSSProperties } from "react";
import { mapsDirectionsHref, mapsEmbedSrc } from "@/lib/google-maps";
import { HBT_ASSETS } from "@/lib/hoa-ban-trang-assets";
import { emptyContent, giftQrSrc, hasGiftAccount, isBlankContent, type FamilySide, type InvitationContent } from "@/lib/invitation-content";
import { canChiYear, solarToLunar } from "@/lib/lunar";
import { photoSrc } from "@/lib/media";
import type { Invitation, Photo } from "@/lib/types";
import { HbtAlbum } from "./HbtAlbum";
import { HbtGiftBox } from "./HbtGiftBox";
import { HbtGuestbook } from "./HbtGuestbook";
import { MusicButton, type MusicButtonHandle } from "./MusicButton";
import type { AlbumSlide } from "./VbAlbumSlider";
import type { GiftAccount } from "./VbGiftBox";
import { previewNoticeText, type InvitationViewProps } from "./types";
import "./hoa-ban-trang.css";
import "./vintage-burgundy.css";

function parentPair(side: FamilySide, fallback: string): string[] {
  const named = [side.fatherName, side.motherName].filter(Boolean);
  if (named.length) return named;
  return fallback
    .split("·")
    .map((part) => part.trim().replace(/^(Ông|Bà)\s+/i, ""))
    .filter(Boolean);
}

function resolveContent(invitation: Invitation): InvitationContent {
  const raw = invitation.content;
  if (!raw) return emptyContent();
  if (!isBlankContent(raw)) return raw;
  return { ...emptyContent(), photoCrops: raw.photoCrops || {} };
}

function shortDateLabel(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return "";
  const monthPadded = String(month).padStart(2, "0");
  return `${day} tháng ${monthPadded}, ${year}`;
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

type FallingSakura = {
  left: string;
  delay: string;
  duration: string;
  size: number;
  fill: string;
  rotate: number;
  sway: number;
  peak: number;
};

const COVER_FALLING_SAKURA: FallingSakura[] = [
  { left: "4%", delay: "0s", duration: "16s", size: 14, fill: "#f8b4c4", rotate: -12, sway: 22, peak: 0.52 },
  { left: "12%", delay: "2.8s", duration: "18s", size: 11, fill: "#ffd4e0", rotate: 18, sway: -16, peak: 0.46 },
  { left: "21%", delay: "5.4s", duration: "15s", size: 16, fill: "#f29ab0", rotate: -24, sway: 28, peak: 0.5 },
  { left: "30%", delay: "1.2s", duration: "17s", size: 10, fill: "#ffc9d9", rotate: 8, sway: -20, peak: 0.44 },
  { left: "38%", delay: "7s", duration: "19s", size: 13, fill: "#f8b4c4", rotate: -6, sway: 24, peak: 0.48 },
  { left: "47%", delay: "3.6s", duration: "14s", size: 12, fill: "#ffb8cc", rotate: 22, sway: -14, peak: 0.5 },
  { left: "55%", delay: "9.2s", duration: "18s", size: 15, fill: "#f29ab0", rotate: -18, sway: 30, peak: 0.47 },
  { left: "64%", delay: "0.8s", duration: "16s", size: 9, fill: "#ffd4e0", rotate: 14, sway: 18, peak: 0.42 },
  { left: "72%", delay: "6.2s", duration: "17s", size: 14, fill: "#f8b4c4", rotate: -10, sway: -26, peak: 0.51 },
  { left: "81%", delay: "4.4s", duration: "15s", size: 11, fill: "#ffc9d9", rotate: 26, sway: 20, peak: 0.45 },
  { left: "90%", delay: "10.5s", duration: "19s", size: 13, fill: "#f29ab0", rotate: -20, sway: -22, peak: 0.49 },
  { left: "8%", delay: "12s", duration: "16s", size: 10, fill: "#ffb8cc", rotate: 12, sway: 16, peak: 0.43 },
  { left: "26%", delay: "11s", duration: "18s", size: 12, fill: "#ffd4e0", rotate: -16, sway: -24, peak: 0.46 },
  { left: "44%", delay: "13.5s", duration: "15s", size: 14, fill: "#f8b4c4", rotate: 20, sway: 26, peak: 0.5 },
  { left: "59%", delay: "8.8s", duration: "17s", size: 9, fill: "#ffc9d9", rotate: -8, sway: -18, peak: 0.41 },
  { left: "76%", delay: "14.2s", duration: "16s", size: 15, fill: "#f29ab0", rotate: 16, sway: 22, peak: 0.48 },
  { left: "94%", delay: "2.2s", duration: "18s", size: 11, fill: "#ffb8cc", rotate: -22, sway: -28, peak: 0.44 },
];

function SakuraFlake({ fill }: { fill: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
      <path
        fill={fill}
        d="M12 3.2a.9.9 0 0 1 .86.62l1.1 3.26 3.26-1.1a.9.9 0 0 1 1.12 1.12l-1.1 3.26 3.26 1.1a.9.9 0 0 1 0 1.72l-3.26 1.1 1.1 3.26a.9.9 0 0 1-1.12 1.12l-3.26-1.1-1.1 3.26a.9.9 0 0 1-1.72 0l-1.1-3.26-3.26 1.1a.9.9 0 0 1-1.12-1.12l1.1-3.26-3.26-1.1a.9.9 0 0 1 0-1.72l3.26-1.1-1.1-3.26a.9.9 0 0 1 1.12-1.12l3.26 1.1 1.1-3.26A.9.9 0 0 1 12 3.2Z"
      />
      <circle cx="12" cy="12" r="2.1" fill="#fff5f8" opacity="0.85" />
    </svg>
  );
}

function CoverFallingSakura() {
  return (
    <div className="hb-cover-fall pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {COVER_FALLING_SAKURA.map((flake, index) => (
        <span
          key={index}
          className="hb-cover-sakura"
          style={
            {
              left: flake.left,
              width: flake.size,
              height: flake.size,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
              ["--hb-sakura-rot" as string]: `${flake.rotate}deg`,
              ["--hb-sakura-sway" as string]: `${flake.sway}px`,
              ["--hb-sakura-peak" as string]: String(flake.peak),
            } as CSSProperties
          }
        >
          <SakuraFlake fill={flake.fill} />
        </span>
      ))}
    </div>
  );
}

function CoverSpray({ position }: { position: "top" | "bottom" }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={HBT_ASSETS.flowerCluster}
      alt=""
      className={`hb-cover-spray ${position === "top" ? "hb-cover-spray-top" : "hb-cover-spray-bottom"}`}
    />
  );
}

function CoverOrnament() {
  return (
    <span className="mt-1 flex items-center gap-2.5 text-[var(--hb-accent)]" aria-hidden="true">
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
    <section className="hb-cover @container relative grid h-full min-h-0 w-full min-w-0 flex-1 place-items-center overflow-hidden px-4 py-5 @xl:px-8 @xl:py-10">
      <CoverFallingSakura />

      <div className="hb-cover-stage relative z-10">
        <div className="hb-cover-card relative overflow-hidden rounded-2xl shadow-[0_24px_60px_rgb(36_44_30/0.45)]">
          <CoverSpray position="top" />
          <CoverSpray position="bottom" />

          <div className="hb-cover-inner">
            <span
              className="hb-cover-badge grid h-[clamp(2.2rem,8cqw,2.85rem)] w-[clamp(2.2rem,8cqw,2.85rem)] shrink-0 place-items-center rounded-full bg-[var(--hb-olive-badge)] text-[var(--hb-cream)]"
              aria-hidden="true"
            >
              <svg viewBox="4 5 16 16" className="h-[46%] w-[46%]" fill="currentColor">
                <path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.65-7 9-7 9z" />
              </svg>
            </span>

            <h1 className="hb-cover-names font-cormorant font-normal text-[var(--hb-text-primary)]">
              <span className="block break-words">{groomName}</span>
              <span className="block py-0.5 text-[0.55em] font-semibold leading-[1.1]">&</span>
              <span className="block break-words">{brideName}</span>
            </h1>

            <CoverOrnament />

            {dateLabel ? <p className="hb-cover-meta font-lora text-[var(--hb-text-secondary)]">{dateLabel}</p> : null}

            <p className="hb-cover-meta font-lora text-[var(--hb-accent)]">Thân Mời</p>

            <button type="button" className="hb-btn-cover hb-btn-cover-pulse mt-1.5 w-auto shrink-0" onClick={onOpen}>
              Mở thiệp
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function FamilyColumn({ parents, place }: { parents: string[]; place: string }) {
  return (
    <div className="hb-info-col">
      <p className="hb-info-label">Ông Bà</p>
      {parents.map((name) => (
        <p key={name} className="hb-info-name">
          {name}
        </p>
      ))}
      {place ? <p className="hb-info-place">{place}</p> : null}
    </div>
  );
}

function Announcement({ invitation, content }: { invitation: Invitation; content: InvitationContent }) {
  const events = content.events.filter((event) => event.name || event.venueName || event.date || event.venueAddress);
  const ceremonyEvent = content.events.find((event) => event.type === "ceremony");
  const vuQuyEvent = content.events.find((event) => event.type === "vu-quy");
  const brideHouseRite = content.houseMode === "split" && Boolean(vuQuyEvent) && (content.viewHouse === "bride" || !ceremonyEvent);
  const riteEvent = brideHouseRite ? vuQuyEvent : ceremonyEvent || events[0];
  const riteName = brideHouseRite ? "Lễ vu quy" : "Lễ thành hôn";
  const riteVenue = riteEvent?.venueName || invitation.venue || "Tư gia";
  const riteTime = riteEvent?.startTime || (brideHouseRite ? "" : invitation.weddingTime);
  const riteDate = riteEvent?.date || (brideHouseRite ? "" : invitation.weddingDate);
  const parts = riteDate ? dateParts(riteDate) : null;

  return (
    <section className="hb-announce @container">
      <p className="hb-announce-lead">
        Trân trọng báo tin
        <br />
        {riteName} của con chúng tôi
      </p>

      <div className="hb-announce-couple">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={HBT_ASSETS.flowerCluster} alt="" className="hb-announce-flower" />
        <p className="hb-announce-name">{invitation.groomName}</p>
        <p className="hb-announce-amp" aria-hidden="true">
          &
        </p>
        <p className="hb-announce-name">{invitation.brideName}</p>
      </div>

      <p className="hb-announce-lead">
        {riteName} được cử hành tại
        <br />
        {riteVenue}
      </p>

      {riteTime ? (
        <>
          <p className="hb-announce-lead hb-announce-at">Vào lúc</p>
          <p className="hb-announce-time">{riteTime}</p>
        </>
      ) : null}

      {parts ? <DateBlock parts={parts} /> : null}
    </section>
  );
}

function minusMinutes(time: string, minutes: number): string {
  const [hours, mins] = time.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(mins)) return "";
  const total = (((hours * 60 + mins - minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function addMinutes(time: string, minutes: number): string {
  return minusMinutes(time, -minutes);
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

function eventWhen(date: string): string {
  const parts = date ? dateParts(date) : null;
  if (!parts) return "";
  return [parts.weekday, shortDate(date)].filter(Boolean).join(" · ");
}

type ScheduleItem = { time: string; label: string };
type Schedule = { key: string; side: string; when: string; items: ScheduleItem[] };

/** Ăn cỗ: đón khách −30 → khai tiệc → vui chơi (+60) → kết thúc 22:00. Ghi ngày nếu khác ngày lễ. */
function buildFeastSchedule(partyTime: string, partyDate = "", riteDate = ""): ScheduleItem[] {
  const dayNote = partyDate && riteDate && partyDate !== riteDate ? ` (${dayMonth(partyDate)})` : "";
  return [
    { time: minusMinutes(partyTime, 30), label: "Đón khách" },
    { time: partyTime, label: `Khai tiệc cưới${dayNote}` },
    { time: addMinutes(partyTime, 60), label: "Vui chơi ca nhạc" },
    { time: "22:00", label: "Kết thúc tiệc cưới" },
  ].filter((item) => item.time);
}

/** Lễ: vu quy → thành hôn → kết thúc chương trình (+30). */
function buildCeremonySchedule(ceremonyTime: string, vuQuyTime = ""): ScheduleItem[] {
  const wedding = ceremonyTime || (vuQuyTime ? addMinutes(vuQuyTime, 60) : "");
  const items: ScheduleItem[] = [];
  if (vuQuyTime) items.push({ time: vuQuyTime, label: "Lễ vu quy" });
  if (wedding) items.push({ time: wedding, label: "Lễ thành hôn" });
  if (wedding) items.push({ time: addMinutes(wedding, 30), label: "Kết thúc chương trình" });
  return items.filter((item) => item.time);
}

function ScheduleCard({ schedules }: { schedules: Schedule[] }) {
  const [activeKey, setActiveKey] = useState(schedules[0]?.key);
  const schedule = schedules.find((item) => item.key === activeKey) || schedules[0];
  if (!schedule) return null;
  return (
    <section className="hb-block hb-schedule @container">
      <h2 className="hb-section-title">Lịch trình ngày cưới</h2>
      {schedules.length > 1 ? (
        <div className="hb-tabs" role="tablist">
          {schedules.map((item) => (
            <button key={item.key} type="button" role="tab" aria-selected={item.key === schedule.key} onClick={() => setActiveKey(item.key)} className={item.key === schedule.key ? "is-active" : ""}>
              {item.side}
            </button>
          ))}
        </div>
      ) : null}
      {schedule.when ? <p className="hb-schedule-when">{schedule.when}</p> : null}
      <ol className="hb-timeline">
        {schedule.items.map((item) => (
          <li key={`${item.time}-${item.label}`}>
            <span className="hb-timeline-time">{item.time}</span>
            <span className="hb-timeline-dot" aria-hidden="true" />
            <span className="hb-timeline-label">{item.label}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function googleCalendarHref(title: string, date: string, location: string): string {
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) return "";
  const start = `${year}${String(month).padStart(2, "0")}${String(day).padStart(2, "0")}`;
  const endAt = new Date(year, month - 1, day + 1);
  const end = `${endAt.getFullYear()}${String(endAt.getMonth() + 1).padStart(2, "0")}${String(endAt.getDate()).padStart(2, "0")}`;
  const params = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${start}/${end}`, details: "Thiệp cưới" });
  if (location) params.set("location", location);
  return `https://calendar.google.com/calendar/render?${params}`;
}

function DateBlock({ parts }: { parts: NonNullable<ReturnType<typeof dateParts>> }) {
  return (
    <>
      <div className="hb-announce-date">
        <span className="hb-announce-date-side">{parts.weekday}</span>
        <span className="hb-announce-date-rule" aria-hidden="true" />
        <span className="hb-announce-day">{parts.day}</span>
        <span className="hb-announce-date-rule" aria-hidden="true" />
        <span className="hb-announce-date-side">Tháng {parts.month}</span>
      </div>
      <p className="hb-announce-year">{parts.year}</p>
      <p className="hb-announce-lunar">({parts.lunar})</p>
    </>
  );
}

function PartyCalendar({ iso }: { iso: string }) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return null;
  const offset = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const total = new Date(year, month, 0).getDate();
  const cells = [...Array(offset).fill(0), ...Array.from({ length: total }, (_, index) => index + 1)];
  return (
    <div className="hb-calendar">
      <p className="hb-calendar-title">
        Tháng {String(month).padStart(2, "0")} / {year}
      </p>
      <div className="hb-calendar-week">
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
      <div className="hb-calendar-days">
        {cells.map((value, index) => (
          <span key={index} className="hb-calendar-cell">
            {value === day ? (
              <span className="hb-calendar-heart">
                <svg viewBox="4 5 16 16" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.65-7 9-7 9z" fill="currentColor" stroke="#fff" strokeWidth="0.7" />
                </svg>
                <span className="relative -mt-0.5">{value}</span>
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

function Flower({ className }: { className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={HBT_ASSETS.flowerCluster} alt="" className={`hb-deco ${className}`} />;
}

type Venue = { key: string; side: string; name: string; address: string; mapUrl: string };

function VenueBlock({ venues }: { venues: Venue[] }) {
  const [activeKey, setActiveKey] = useState(venues[0]?.key);
  const venue = venues.find((item) => item.key === activeKey) || venues[0];
  if (!venue) return null;
  const query = [venue.name, venue.address].filter(Boolean).join(", ");
  const embed = mapsEmbedSrc(venue.mapUrl, query);
  const directions = mapsDirectionsHref(venue.mapUrl, query);

  return (
    <section className="hb-block @container">
      <h2 className="hb-section-title hb-section-title-lg">Tiệc cưới sẽ tổ chức tại</h2>
      {venues.length > 1 ? (
        <div className="hb-tabs" role="tablist">
          {venues.map((item) => (
            <button key={item.key} type="button" role="tab" aria-selected={item.key === venue.key} onClick={() => setActiveKey(item.key)} className={item.key === venue.key ? "is-active" : ""}>
              {item.side}
            </button>
          ))}
        </div>
      ) : null}
      <p className="hb-venue-address">{query}</p>
      <span className="hb-venue-rule" aria-hidden="true" />
      {embed ? (
        <div className="hb-map">
          <iframe title={`Bản đồ ${venue.name || venue.address}`} src={embed} className="block h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        </div>
      ) : null}
      {directions ? (
        <a href={directions} target="_blank" rel="noreferrer" className="hb-directions">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 3 3 10.5l7.5 3L13.5 21z" />
          </svg>
          Chỉ đường
        </a>
      ) : null}
    </section>
  );
}

const DRESS_CODE = ["#3a322b", "#b9a086", "#f4efe6"];

function InvitationBody({ invitation, content, photos, preview }: { invitation: Invitation; content: InvitationContent; photos: Photo[]; preview: boolean }) {
  const byId = new Map(photos.map((photo) => [photo.id, photo]));
  const crops = content.photoCrops || {};
  const galleryPhotos =
    content.photos.length && !isBlankContent(content)
      ? content.photos.filter((item) => item.visible).flatMap((item) => {
          const photo = byId.get(item.photoId);
          return photo ? [{ photo, caption: item.caption }] : [];
        })
      : photos.map((photo) => ({ photo, caption: "" }));
  const albumSlides: AlbumSlide[] = galleryPhotos.length
    ? galleryPhotos.map(({ photo, caption }) => ({ key: photo.id, src: photoSrc(photo, 1000), alt: caption || photo.name, crop: crops[photo.id] }))
    : preview
      ? HBT_ASSETS.sampleAlbum.map((src, index) => ({ key: src, src, alt: `Ảnh cưới mẫu ${index + 1}` }))
      : [];

  const events = content.events.filter((event) => event.name || event.venueName || event.date || event.venueAddress);
  const partyEvent = events.find((event) => ["groom-party", "bride-party", "reception"].includes(event.type));
  const ceremonyEvent = events.find((event) => event.type === "ceremony");
  const partyDate = partyEvent?.date || invitation.weddingDate || content.calendarHighlightDate || events[0]?.date || "";
  const partyParts = partyDate ? dateParts(partyDate) : null;
  const partyTime = partyEvent?.startTime || invitation.weddingTime || ceremonyEvent?.startTime || "";
  const welcomeTime = partyTime ? minusMinutes(partyTime, 30) : "";
  const venueName = partyEvent?.venueName || invitation.venue || events[0]?.venueName || "";
  const venueAddress = partyEvent?.venueAddress || invitation.address || events[0]?.venueAddress || "";
  const calendarHref = partyDate ? googleCalendarHref(`Tiệc cưới ${invitation.groomName} & ${invitation.brideName}`, partyDate, [venueName, venueAddress].filter(Boolean).join(", ")) : "";

  const toVenue = (event: (typeof events)[number], side: string): Venue => {
    const place = content.places.find((item) => item.eventId === event.id);
    return { key: event.id, side, name: event.venueName || place?.name || "", address: event.venueAddress || place?.address || "", mapUrl: event.mapUrl || place?.mapUrl || "" };
  };
  const sideVenues = [
    ...events.filter((event) => event.type === "groom-party").map((event) => toVenue(event, "Nhà trai")),
    ...events.filter((event) => event.type === "bride-party").map((event) => toVenue(event, "Nhà gái")),
  ].filter((venue) => venue.name || venue.address || venue.mapUrl);
  const fallbackVenue: Venue | null =
    venueName || venueAddress || invitation.mapUrl ? { key: "main", side: "Tiệc cưới", name: venueName, address: venueAddress, mapUrl: partyEvent?.mapUrl || invitation.mapUrl || "" } : null;
  const venues = sideVenues.length ? sideVenues : fallbackVenue ? [fallbackVenue] : [];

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
      when: eventWhen(feastEvent.date),
      items: buildFeastSchedule(feastEvent.startTime, feastEvent.date, scheduleRiteDate),
    });
  }
  if (timedCeremony || timedVuQuy) {
    const rite = timedCeremony || timedVuQuy!;
    sideSchedules.push({
      key: `rite-${rite.id}`,
      side: "Lễ thành hôn",
      when: eventWhen(rite.date),
      items: buildCeremonySchedule(timedCeremony?.startTime || "", timedVuQuy?.startTime || ""),
    });
  }
  const schedules: Schedule[] = sideSchedules.length
    ? sideSchedules
    : partyTime
      ? [{ key: "main", side: "Tiệc cưới", when: eventWhen(partyDate), items: buildFeastSchedule(partyTime, partyDate, partyDate) }]
      : [];

  const giftAccounts: GiftAccount[] = [
    { key: "groom", role: "Chú rể", name: invitation.groomName, side: content.groomFamily },
    { key: "bride", role: "Cô dâu", name: invitation.brideName, side: content.brideFamily },
  ]
    .filter(({ side }) => hasGiftAccount(side))
    .map(({ side, ...rest }) => ({ ...rest, bankId: side.bankId, bankAccount: side.bankAccount, bankHolder: side.bankHolder, qrImage: giftQrSrc(side.bankQrKey) }));

  const scrollToGuestbook = () => document.getElementById("hb-guestbook")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <>
      {albumSlides.length ? (
        <section className="hb-block hb-album @container">
          <h2 className="hb-section-title">Album ảnh</h2>
          <HbtAlbum slides={albumSlides} title={`${invitation.groomName} & ${invitation.brideName}`} />
        </section>
      ) : null}

      {partyParts ? (
        <section className="hb-block hb-party @container">
          <Flower className="hb-party-flower-r" />
          <Flower className="hb-party-flower-l" />
          <p className="hb-announce-lead">
            Thông tin tiệc cưới
            <br />
            Tiệc cưới sẽ diễn ra vào lúc:
          </p>
          {partyTime ? <p className="hb-announce-time">{partyTime}</p> : null}
          <DateBlock parts={partyParts} />
          {partyTime ? (
            <div className="hb-party-times">
              <div>
                <p>Đón khách</p>
                <p>{welcomeTime}</p>
              </div>
              <div>
                <p>Khai tiệc</p>
                <p>{partyTime}</p>
              </div>
            </div>
          ) : null}
          {content.calendarEnabled !== false ? <PartyCalendar iso={partyDate} /> : null}
          {calendarHref ? (
            <a href={calendarHref} target="_blank" rel="noreferrer" className="hb-calendar-link">
              Thêm vào lịch
            </a>
          ) : null}
          <button type="button" onClick={scrollToGuestbook} className="hb-btn-solid hb-btn-rsvp">
            Gửi lời chúc
          </button>
        </section>
      ) : null}

      {venues.length ? <VenueBlock venues={venues} /> : null}

      <section className="hb-block @container">
        <h2 className="hb-section-title">Dress code</h2>
        <p className="hb-section-sub">Trang phục dự tiệc</p>
        <div className="hb-dress">
          {DRESS_CODE.map((color) => (
            <span key={color} style={{ backgroundColor: color }} />
          ))}
        </div>
      </section>

      {schedules.length ? <ScheduleCard schedules={schedules} /> : null}

      <section id="hb-guestbook" className="hb-guestbook @container">
        <Flower className="hb-guestbook-flower" />
        <HbtGuestbook invitationId={invitation.id} preview={preview} />
      </section>

      <section className="hb-block hb-gift @container">
        <Flower className="hb-gift-flower-r" />
        <Flower className="hb-gift-flower-l" />
        {giftAccounts.length || preview ? <HbtGiftBox accounts={giftAccounts} /> : null}
        <p className="hb-closing">{content.closingMessage || invitation.thankYou || "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!"}</p>
        <p className="hb-brand">♡ PICORA</p>
      </section>
    </>
  );
}

function InvitationPaper({ invitation, photos, preview, previewNotice }: { invitation: Invitation; photos: Photo[]; preview: boolean; previewNotice?: string }) {
  const content = resolveContent(invitation);
  const groomParents = parentPair(content.groomFamily, invitation.groomParents);
  const brideParents = parentPair(content.brideFamily, invitation.brideParents);
  const groomPlace = content.groomFamily.familyAddress || content.groomFamily.hometown;
  const bridePlace = content.brideFamily.familyAddress || content.brideFamily.hometown;

  return (
    <article className={`hb-theme hb-paper relative mx-auto flex w-full min-w-0 flex-col ${preview ? "min-h-full" : "min-h-screen"} max-w-[520px]`}>
      {previewNoticeText(preview, previewNotice) ? (
        <p className="z-20 shrink-0 bg-[var(--hb-olive-badge)] px-4 py-2 text-center font-lora text-xs font-medium text-[var(--hb-cream)]">
          {previewNoticeText(preview, previewNotice)}
        </p>
      ) : null}

      <section className="hb-hero @container">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={HBT_ASSETS.flowerCluster} alt="" className="hb-hero-corner hb-hero-corner-tl" />

        <div className="hb-hero-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={HBT_ASSETS.flowerFrame} alt="" className="hb-hero-frame-art" />
          <div className="hb-hero-copy">
            <p className="hb-hero-kicker">The Wedding Of</p>
            <h1 className="hb-hero-names">
              <span className="block">{invitation.groomName}</span>
              <span className="hb-hero-amp">&</span>
              <span className="block">{invitation.brideName}</span>
            </h1>
          </div>
        </div>
      </section>

      <section className="hb-info @container">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={HBT_ASSETS.flowerCluster} alt="" className="hb-hero-corner hb-hero-corner-br" />
        <h2 className="hb-info-title text-center">Thông tin lễ cưới</h2>
        <div className="hb-info-grid">
          <FamilyColumn parents={groomParents} place={groomPlace} />
          <FamilyColumn parents={brideParents} place={bridePlace} />
        </div>
      </section>

      <Announcement invitation={invitation} content={content} />
      <InvitationBody invitation={invitation} content={content} photos={photos} preview={preview} />
    </article>
  );
}

export function HoaBanTrang(props: InvitationViewProps) {
  const { invitation, photos, entranceRevealed, onEntranceReveal, preview = false, previewNotice } = props;
  const entranceControlled = entranceRevealed !== undefined;
  const [openLocal, setOpenLocal] = useState(false);
  const open = entranceControlled ? entranceRevealed : openLocal;
  const musicRef = useRef<MusicButtonHandle>(null);

  const revealInvitation = () => {
    if (entranceControlled) onEntranceReveal?.();
    else setOpenLocal(true);
    musicRef.current?.play();
  };

  const weddingDate = invitation.weddingDate || invitation.content?.calendarHighlightDate || invitation.content?.events[0]?.date || "";
  const dateLabel = weddingDate ? shortDateLabel(weddingDate) : "";

  const musicClass = preview ? "sticky bottom-4 z-30 ml-auto mr-3 -mt-[4.4rem] mb-3" : "fixed bottom-5 right-5 z-30";

  return (
    <>
      {open ? (
        <InvitationPaper invitation={invitation} photos={photos} preview={preview} previewNotice={previewNotice} />
      ) : (
        <article
          className={`hb-theme relative mx-auto flex w-full min-w-0 flex-col ${
            preview ? "hb-cover-shell h-full min-h-full max-w-none" : "hb-cover-shell min-h-[100dvh] max-w-none"
          }`}
        >
          {previewNoticeText(preview, previewNotice) ? (
            <p className="z-20 shrink-0 bg-[var(--hb-olive-badge)] px-4 py-2 text-center font-lora text-xs font-medium text-[var(--hb-cream)]">
              {previewNoticeText(preview, previewNotice)}
            </p>
          ) : null}

          <Cover groomName={invitation.groomName} brideName={invitation.brideName} dateLabel={dateLabel} onOpen={revealInvitation} />
        </article>
      )}

      {invitation.musicUrl ? (
        <MusicButton ref={musicRef} url={invitation.musicUrl} variant="vintage" visible={open} className={`hb-music-btn ${musicClass}`} />
      ) : null}
    </>
  );
}