"use client";

import { useMemo, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { photoSrc } from "@/lib/media";
import { countdownClock, emptyContent, eventTypeLabel, isBlankContent, type FamilySide, type InvitationContent } from "@/lib/invitation-content";
import { VB_ASSETS } from "@/lib/vintage-burgundy-assets";
import type { Invitation, Photo } from "@/lib/types";
import { Countdown } from "./Countdown";
import { MusicButton } from "./MusicButton";
import type { InvitationViewProps } from "./types";
import "./vintage-burgundy.css";

function longDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return "";
  return new Date(year, month - 1, day).toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function familyParents(side: FamilySide): string {
  return [side.fatherName, side.motherName].filter(Boolean).join(" · ");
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

function Frame({ photo, className, alt }: { photo?: Photo; className: string; alt: string }) {
  if (!photo) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photoSrc(photo, 1400)} alt={alt} className={`${className} w-full object-cover object-center`} />
  );
}

function HeartDay({ day }: { day: number }) {
  return (
    <span className="relative grid h-9 w-9 place-items-center font-lora text-[13px] text-[var(--vb-ivory-light)]">
      <svg viewBox="0 0 24 24" className="absolute h-8 w-8 text-[var(--vb-antique-gold)]" aria-hidden="true">
        <path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.65-7 9-7 9z" fill="currentColor" opacity="0.85" />
      </svg>
      <span className="relative">{day}</span>
    </span>
  );
}

function Month({ iso, dark = false }: { iso: string; dark?: boolean }) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return null;
  const first = new Date(year, month - 1, 1);
  const offset = (first.getDay() + 6) % 7;
  const total = new Date(year, month, 0).getDate();
  const cells = [...Array(offset).fill(0), ...Array.from({ length: total }, (_, index) => index + 1)];
  const label = first.toLocaleDateString("vi-VN", { month: "long", year: "numeric" });
  const ink = dark ? "text-[var(--vb-ivory-light)]" : "text-[var(--vb-text-primary)]";
  const muted = dark ? "text-[var(--vb-ivory-light)]/55" : "text-[var(--vb-text-secondary)]";
  return (
    <div className="mx-auto max-w-[300px]">
      <p className={`text-center font-playfair text-lg capitalize ${ink}`}>{label}</p>
      <div className={`mt-4 grid grid-cols-7 text-center font-lora text-[11px] uppercase tracking-[0.14em] ${muted}`}>
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
      <div className={`mt-2 grid grid-cols-7 text-center font-lora text-sm ${ink}`}>
        {cells.map((value, index) => (
          <span key={index} className="grid h-9 place-items-center">
            {value ? value === day ? <HeartDay day={value} /> : value : null}
          </span>
        ))}
      </div>
    </div>
  );
}

function FloralCorner({ className, dark = false }: { className: string; dark?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={VB_ASSETS.flowerCluster} alt="" className={`${className} ${dark ? "vb-flower-dark" : "vb-flower-light"} object-contain`} />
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

function CoverOrnament() {
  return (
    <svg viewBox="0 0 120 16" className="mx-auto mt-3 h-4 w-[4.5rem] text-[var(--vb-antique-gold)]" aria-hidden="true">
      <path
        d="M60 8c-8 0-12-4-18-4s-10 4-18 4m36 0c8 0 12-4 18-4s10 4 18 4M60 8c0-3-2-6-4-6m4 6c0 3 2 6 4 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeLinecap="round"
      />
      <circle cx="60" cy="8" r="1.25" fill="currentColor" />
    </svg>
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
    <section className="vb-cover relative grid min-h-[100dvh] w-full min-w-0 place-items-center overflow-x-hidden px-4 py-10 sm:px-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={VB_ASSETS.envelopeBackground} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-0 bg-[#4a0e0e]/25" aria-hidden="true" />
      <CoverFallingHearts />

      <div className="relative z-10 w-[min(88vw,19.5rem)]">
        <div className="vb-cover-card relative mx-auto aspect-[3/4] w-full overflow-hidden rounded-2xl shadow-[0_24px_56px_rgb(0_0_0/0.4)]">
          <FloralCorner className="vb-cover-flower-tl pointer-events-none absolute z-[1]" />
          <FloralCorner className="vb-cover-flower-br pointer-events-none absolute z-[1]" />

          <div className="relative z-10 flex h-full flex-col items-center px-5 pb-6 pt-8 text-center sm:px-6">
            <span className="vb-cover-badge mb-3 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--vb-burgundy)] text-[var(--vb-ivory-light)]" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="currentColor">
                <path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.65-7 9-7 9z" />
              </svg>
            </span>

            <h1 className="font-cormorant text-[clamp(1.65rem,7.5vw,2.15rem)] font-normal leading-[1.16] text-[var(--vb-text-primary)]">
              <span className="block">{groomName} &</span>
              <span className="block">{brideName}</span>
            </h1>

            <CoverOrnament />

            {dateLabel ? (
              <p className="mt-2 font-cormorant text-[clamp(1rem,4.2vw,1.125rem)] text-[var(--vb-text-secondary)]">{dateLabel}</p>
            ) : null}

            <p className="mt-5 font-lora text-[11px] uppercase tracking-[0.4em] text-[var(--vb-rose-brown)]">Thân Mời</p>

            <button type="button" className="vb-btn-cover vb-btn-cover-pulse mt-auto w-[88%] max-w-[15rem]" onClick={onOpen}>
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
  if (raw && !isBlankContent(raw)) return raw;
  return emptyContent();
}

export function VintageBurgundy({
  invitation,
  studioName,
  photos,
  shareUrl,
  showBrand,
  preview = false,
  entranceRevealed,
  onEntranceReveal,
}: InvitationViewProps) {
  const entranceControlled = entranceRevealed !== undefined;
  const [openLocal, setOpenLocal] = useState(false);
  const open = entranceControlled ? entranceRevealed : openLocal;
  const revealInvitation = () => {
    if (entranceControlled) onEntranceReveal?.();
    else setOpenLocal(true);
  };
  const [rsvpSent, setRsvpSent] = useState(false);
  const content = resolveContent(invitation);
  const byId = useMemo(() => new Map(photos.map((photo) => [photo.id, photo])), [photos]);
  const photoOf = (id: string) => (id ? byId.get(id) : undefined);

  const names = `${invitation.groomName} & ${invitation.brideName}`;
  const weddingDate = invitation.weddingDate || content.calendarHighlightDate || content.events[0]?.date || "";
  const dateLabel = weddingDate ? shortDate(weddingDate) : "";
  const when = [longDate(weddingDate), invitation.weddingTime || content.events[0]?.startTime].filter(Boolean).join(" · ");

  const hero = photoOf(content.coverImageId) || photos[0];
  const coupleEntry = content.photos.find((item) => item.visible && item.kind === "couple");
  const couple = coupleEntry ? photoOf(coupleEntry.photoId) : photos[1];
  const galleryPhotos =
    content.photos.length && !isBlankContent(content)
      ? content.photos.filter((item) => item.visible).flatMap((item) => {
          const photo = photoOf(item.photoId);
          return photo ? [{ photo, caption: item.caption }] : [];
        })
      : photos.slice(hero ? 1 : 0).map((photo) => ({ photo, caption: "" }));

  const message = content.invitationMessage || invitation.message;
  const intro = content.introduction;
  const thankYou = content.closingMessage || invitation.thankYou;
  const groomParentsLine = invitation.groomParents || familyParents(content.groomFamily);
  const brideParentsLine = invitation.brideParents || familyParents(content.brideFamily);
  const invitationFrom = content.invitationFrom;
  const showInviteCard = Boolean(intro || message || invitationFrom || groomParentsLine || brideParentsLine);
  const events = content.events.filter((event) => event.name || event.venueName || event.date || event.venueAddress);
  const venueName = invitation.venue || events[0]?.venueName || "";
  const venueAddress = invitation.address || events[0]?.venueAddress || "";
  const mapUrl = invitation.mapUrl || events[0]?.mapUrl || "";
  const calendarHref = weddingDate
    ? googleCalendarHref(`Lễ cưới ${names}`, weddingDate, [venueName, venueAddress].filter(Boolean).join(", "))
    : "";

  const onRsvp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRsvpSent(true);
  };

  const musicClass = preview
    ? "sticky bottom-4 z-30 ml-auto mr-4 mt-4 block w-fit rounded-full bg-[var(--vb-burgundy)] px-4 py-2 font-lora text-[12px] tracking-wide text-[var(--vb-ivory-light)]"
    : "fixed bottom-5 right-5 z-30 rounded-full bg-[var(--vb-burgundy)] px-4 py-2 font-lora text-[12px] tracking-wide text-[var(--vb-ivory-light)]";

  return (
    <article className={`vb-theme relative mx-auto min-h-screen w-full min-w-0 ${open ? "max-w-[520px]" : "max-w-none"}`}>
      {preview ? (
        <p className="bg-[var(--vb-burgundy)] px-4 py-2 text-center font-lora text-xs font-medium text-[var(--vb-ivory-light)]">
          Bản xem trước. Khách chỉ mở được thiệp sau khi xuất bản.
        </p>
      ) : null}

      {!open ? (
        <Cover groomName={invitation.groomName} brideName={invitation.brideName} dateLabel={dateLabel} onOpen={revealInvitation} />
      ) : null}

      {open ? (
        <div className="vb-paper relative overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={VB_ASSETS.castle} alt="" className="vb-castle-watermark absolute left-1/2 top-[28rem] w-[92%] max-w-md -translate-x-1/2" />

          <header className="relative px-6 pb-2 pt-8 text-center">
            <p className="font-lora text-[11px] uppercase tracking-[0.36em] text-[var(--vb-rose-brown)]">{studioName}</p>
          </header>

          <section className="relative px-5 pb-6 pt-2">
            <div className="relative mx-auto max-w-[360px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={VB_ASSETS.flowerSide} alt="" className="vb-flower-light pointer-events-none absolute -left-4 top-8 z-0 h-32 w-16 object-contain opacity-80" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={VB_ASSETS.flowerSide} alt="" className="vb-flower-light pointer-events-none absolute -right-4 top-12 z-0 h-32 w-16 scale-x-[-1] object-contain opacity-80" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={VB_ASSETS.envelopeCover} alt="" className="relative z-[1] w-full drop-shadow-[0_18px_28px_rgb(77_20_23/0.2)]" />
              {hero ? (
                <div className="absolute left-1/2 top-[18%] z-[2] w-[58%] -translate-x-1/2 rotate-[-4deg] border-[6px] border-white bg-white p-1 shadow-lg">
                  <Frame photo={hero} alt={names} className="aspect-[3/4]" />
                </div>
              ) : null}
            </div>
            <div className="mt-8 text-center">
              <p className="font-playfair text-sm uppercase tracking-[0.28em] text-[var(--vb-burgundy)]">The wedding of</p>
              <h1 className="mt-2 font-cormorant text-[2.35rem] font-normal leading-[1.08] text-[var(--vb-text-primary)] sm:text-[2.65rem]">
                {invitation.groomName}
                <span className="my-1 block font-cormorant text-[1.6rem] italic text-[var(--vb-antique-gold)]">&</span>
                {invitation.brideName}
              </h1>
              {when ? <p className="mt-3 font-lora text-[13px] capitalize text-[var(--vb-text-secondary)]">{when}</p> : null}
            </div>
          </section>

          {showInviteCard ? (
            <section className="relative px-6 pb-8">
              <VbCard className="vb-card-dark relative overflow-hidden px-6 py-8 text-center">
                <FloralCorner className="absolute -bottom-10 -right-6 h-52 w-36" dark />
                {invitationFrom ? <p className="font-playfair text-sm uppercase tracking-[0.22em] text-[var(--vb-antique-gold)]">{invitationFrom}</p> : null}
                {intro ? <p className={`whitespace-pre-line font-lora text-[13px] leading-[1.7] text-[var(--vb-ivory-light)]/90 ${invitationFrom ? "mt-3" : ""}`}>{intro}</p> : null}
                {message ? <p className={`whitespace-pre-line font-cormorant text-xl leading-8 text-[var(--vb-ivory-light)] ${intro || invitationFrom ? "mt-4" : ""}`}>{message}</p> : null}
                {(groomParentsLine || brideParentsLine) && (
                  <div className={`grid gap-4 sm:grid-cols-2 ${intro || message || invitationFrom ? "mt-6 border-t border-white/15 pt-5" : ""}`}>
                    {groomParentsLine ? (
                      <div>
                        <p className="font-playfair text-sm text-[var(--vb-antique-gold)]">Nhà trai</p>
                        <p className="mt-1 font-lora text-[13px] leading-6">{groomParentsLine}</p>
                      </div>
                    ) : null}
                    {brideParentsLine ? (
                      <div>
                        <p className="font-playfair text-sm text-[var(--vb-antique-gold)]">Nhà gái</p>
                        <p className="mt-1 font-lora text-[13px] leading-6">{brideParentsLine}</p>
                      </div>
                    ) : null}
                  </div>
                )}
              </VbCard>
            </section>
          ) : null}

          {couple ? (
            <section className="px-6 pb-6">
              <Frame photo={couple} alt={names} className="aspect-[4/5] rounded-md shadow-[var(--vb-shadow-soft)]" />
            </section>
          ) : null}

          {galleryPhotos.length > 0 ? (
            <section className="px-3 pb-8">
              <p className="mb-3 text-center font-playfair text-lg text-[var(--vb-burgundy)]">Khoảnh khắc của chúng mình</p>
              <div className="vb-carousel">
                {galleryPhotos.map(({ photo, caption }) => (
                  <figure key={photo.id} className="vb-carousel-item">
                    <Frame photo={photo} alt={caption || photo.name} className="aspect-[3/4] rounded-md" />
                    {caption ? <figcaption className="mt-2 text-center font-lora text-xs text-[var(--vb-text-secondary)]">{caption}</figcaption> : null}
                  </figure>
                ))}
              </div>
            </section>
          ) : null}

          {(content.countdownEnabled !== false && weddingDate) || content.calendarEnabled !== false ? (
            <section className="space-y-5 px-6 pb-8">
              {weddingDate && content.countdownEnabled !== false ? (
                <VbCard className="vb-card-dark px-5 py-7">
                  <p className="text-center font-playfair text-lg">Save the date</p>
                  <div className="mt-5 [&_p]:!text-[var(--vb-ivory-light)] [&_p.font-script]:!text-[var(--vb-antique-gold)]">
                    <Countdown date={weddingDate} time={countdownClock(invitation)} />
                  </div>
                </VbCard>
              ) : null}
              {weddingDate && content.calendarEnabled !== false ? (
                <VbCard className="vb-card-dark px-5 py-7">
                  <Month iso={weddingDate} dark />
                  {when ? <p className="mt-5 text-center font-lora text-sm capitalize text-[var(--vb-ivory-light)]/85">{when}</p> : null}
                  {calendarHref ? (
                    <a href={calendarHref} target="_blank" rel="noreferrer" className="vb-btn-primary mt-6 w-full sm:w-auto">
                      Thêm vào lịch
                    </a>
                  ) : null}
                </VbCard>
              ) : null}
            </section>
          ) : null}

          {events.length ? (
            <section className="space-y-5 px-6 pb-8">
              {events.map((event) => {
                const image = photoOf(event.imageId);
                return (
                  <VbCard key={event.id} className="vb-card-dark overflow-hidden">
                    {image ? <Frame photo={image} alt={event.name} className="aspect-[16/10]" /> : null}
                    <div className="relative px-6 py-7 text-center">
                      <FloralCorner className="absolute -bottom-8 -left-6 h-44 w-28" dark />
                      <p className="font-lora text-[11px] uppercase tracking-[0.32em] text-[var(--vb-antique-gold)]">{eventTypeLabel(event.type)}</p>
                      {event.name ? <h2 className="mt-2 font-playfair text-xl">{event.name}</h2> : null}
                      <p className="mt-2 font-lora text-[13px] leading-6 text-[var(--vb-ivory-light)]/88">
                        {[event.date ? longDate(event.date) : "", event.startTime, event.venueName, event.venueAddress].filter(Boolean).join(" · ")}
                      </p>
                      {event.mapUrl.startsWith("https://") ? (
                        <a href={event.mapUrl} target="_blank" rel="noreferrer" className="vb-btn-primary mt-5">
                          Xem bản đồ
                        </a>
                      ) : null}
                    </div>
                  </VbCard>
                );
              })}
            </section>
          ) : venueName || venueAddress || mapUrl ? (
            <section className="px-6 pb-8">
              <VbCard className="vb-card-dark relative overflow-hidden px-6 py-8 text-center">
                <FloralCorner className="absolute -bottom-8 -right-8 h-48 w-32" dark />
                <p className="font-lora text-[11px] uppercase tracking-[0.32em] text-[var(--vb-antique-gold)]">Tiệc cưới</p>
                {venueName ? <h2 className="mt-3 font-playfair text-2xl">{venueName}</h2> : null}
                {venueAddress ? <p className="mt-2 font-lora text-[13px] leading-7 text-[var(--vb-ivory-light)]/88">{venueAddress}</p> : null}
                {when ? <p className="mt-3 font-lora text-sm capitalize">{when}</p> : null}
                {mapUrl.startsWith("https://") ? (
                  <a href={mapUrl} target="_blank" rel="noreferrer" className="vb-btn-primary mt-6">
                    Xem bản đồ
                  </a>
                ) : null}
              </VbCard>
            </section>
          ) : null}

          <section className="px-6 pb-8">
            <div className="vb-paper-light relative overflow-hidden rounded-lg px-5 py-6">
              <p className="text-center font-playfair text-lg text-[var(--vb-burgundy)]">Hành trình yêu thương</p>
              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                {[
                  { src: VB_ASSETS.timeline.cook, label: "Bữa tiệc đầu tiên" },
                  { src: VB_ASSETS.timeline.cake, label: "Cầu hôn" },
                  { src: VB_ASSETS.timeline.camera, label: "Ngày trọng đại" },
                ].map((item) => (
                  <div key={item.label}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.src} alt="" className="mx-auto h-12 w-12 object-contain opacity-85" />
                    <p className="mt-2 font-lora text-[10px] leading-4 text-[var(--vb-text-secondary)]">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="px-6 pb-8">
            <div className="vb-paper-light relative overflow-hidden rounded-lg px-5 py-6">
              <FloralCorner className="absolute -bottom-6 -left-5 h-36 w-24" />
              <p className="text-center font-playfair text-lg text-[var(--vb-burgundy)]">Xác nhận tham dự</p>
              {rsvpSent ? (
                <p className="mt-4 text-center font-lora text-sm text-[var(--vb-text-secondary)]">Cảm ơn bạn đã gửi lời xác nhận. Hẹn gặp trong ngày vui.</p>
              ) : (
                <form className="relative mt-4 space-y-3" onSubmit={onRsvp}>
                  <input className="vb-input" name="name" placeholder="Họ và tên" required />
                  <textarea className="vb-input min-h-[88px] resize-y" name="message" placeholder="Lời chúc hoặc ghi chú" />
                  <button type="submit" className="vb-btn-primary w-full">
                    Gửi xác nhận
                  </button>
                </form>
              )}
            </div>
          </section>

          <section className="px-6 pb-8">
            <div className="vb-paper-light rounded-lg px-5 py-5">
              <p className="text-center font-playfair text-lg text-[var(--vb-burgundy)]">Lời chúc</p>
              <details className="mt-4 border-b border-[var(--vb-border)] py-3 font-lora text-[13px] text-[var(--vb-text-secondary)]">
                <summary className="cursor-pointer list-none text-center font-playfair text-[15px] text-[var(--vb-text-primary)] marker:content-none">
                  Xem lời chúc từ bạn bè
                </summary>
                <p className="mt-3 text-center text-[12px] leading-6">Chưa có lời chúc nào. Hãy là người đầu tiên gửi lời chúc qua form phía trên.</p>
              </details>
            </div>
          </section>

          <section className="px-6 pb-10">
            <div className="vb-paper-light rounded-lg px-5 py-6 text-center">
              <p className="font-playfair text-lg text-[var(--vb-burgundy)]">Mừng cưới</p>
              <p className="mt-2 font-lora text-[13px] leading-6 text-[var(--vb-text-secondary)]">Sự hiện diện của bạn là niềm vinh hạnh cho hai gia đình chúng tôi.</p>
              <div className="mt-5 flex items-end justify-center gap-4">
                {VB_ASSETS.giftEnvelopes.map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt="" className="h-28 w-auto max-w-[42%] object-contain drop-shadow-[0_8px_18px_rgb(77_20_23/0.15)]" />
                ))}
              </div>
            </div>
          </section>

          {thankYou ? (
            <section className="px-8 pb-10 text-center">
              <p className="mx-auto max-w-sm whitespace-pre-line font-cormorant text-2xl italic leading-9 text-[var(--vb-text-primary)]">{thankYou}</p>
              <p className="mt-6 font-cormorant text-3xl text-[var(--vb-burgundy)]">{names}</p>
            </section>
          ) : null}

          {shareUrl ? (
            <section className="px-8 pb-10 text-center">
              <p className="font-lora text-[11px] uppercase tracking-[0.28em] text-[var(--vb-rose-brown)]">Mở trên điện thoại</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=4D1417&bgcolor=F6EFE4&margin=8&data=${encodeURIComponent(shareUrl)}`}
                alt="Mã QR thiệp"
                width={168}
                height={168}
                className="mx-auto mt-4"
              />
            </section>
          ) : null}

          {showBrand ? <p className="pb-16 text-center font-lora text-xs tracking-wide text-[var(--vb-text-secondary)]">Thiệp tạo trên PICORA</p> : <div className="h-12" />}
        </div>
      ) : null}

      <MusicButton url={invitation.musicUrl} className={musicClass} />
    </article>
  );
}

function VbCard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={className}>{children}</div>;
}