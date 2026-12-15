import { photoSrc } from "@/lib/media";
import { countdownClock, emptyContent, eventTypeLabel, type PhotoCrop, type WeddingPlace } from "@/lib/invitation-content";
import type { Photo } from "@/lib/types";
import { CroppedPhoto } from "./CroppedPhoto";
import { Countdown } from "./Countdown";
import { MusicButton } from "./MusicButton";
import { previewNoticeText, type InvitationViewProps } from "./types";

const INK = "#3C2A22";
const WINE = "#7C1E2B";
const GOLD = "#C6A36A";
const PAPER = "#F8F3EC";

function longDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return "";
  return new Date(year, month - 1, day).toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function Frame({ photo, className, alt, crop }: { photo?: Photo; className: string; alt: string; crop?: PhotoCrop | null }) {
  if (!photo) return null;
  return <CroppedPhoto src={photoSrc(photo, 1400)} alt={alt} crop={crop} className={`${className} w-full`} />;
}

function HeartDay({ day }: { day: number }) {
  return (
    <span className="relative grid h-9 w-9 place-items-center">
      <svg viewBox="0 0 24 24" className="absolute h-8 w-8" aria-hidden="true">
        <path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.65-7 9-7 9z" fill="none" stroke={WINE} strokeWidth="1.1" />
      </svg>
      <span className="relative text-[13px]">{day}</span>
    </span>
  );
}

function Month({ iso }: { iso: string }) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return null;
  const first = new Date(year, month - 1, 1);
  const offset = (first.getDay() + 6) % 7;
  const total = new Date(year, month, 0).getDate();
  const cells = [...Array(offset).fill(0), ...Array.from({ length: total }, (_, index) => index + 1)];
  const label = first.toLocaleDateString("vi-VN", { month: "long", year: "numeric" });
  return (
    <div className="mx-auto max-w-[300px]">
      <p className="text-center font-script text-5xl" style={{ color: WINE }}>
        Happy Wedding
      </p>
      <p className="mt-1 text-center font-cormorant text-xl capitalize" style={{ color: INK }}>
        {label}
      </p>
      <div className="mt-5 grid grid-cols-7 text-center font-cormorant text-sm" style={{ color: `${INK}99` }}>
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 text-center font-cormorant text-[15px]" style={{ color: INK }}>
        {cells.map((value, index) => (
          <span key={index} className="grid h-9 place-items-center">
            {value ? value === day ? <HeartDay day={value} /> : value : null}
          </span>
        ))}
      </div>
    </div>
  );
}

function Family({ title, father, mother, address, hometown }: { title: string; father: string; mother: string; address: string; hometown: string }) {
  const lines = [father ? `Ông ${father}` : "", mother ? `Bà ${mother}` : "", address, hometown ? `Quê quán: ${hometown}` : ""].filter(Boolean);
  if (!lines.length) return null;
  return (
    <div className="text-center">
      <p className="font-script text-3xl" style={{ color: WINE }}>
        {title}
      </p>
      <div className="mt-2 space-y-0.5 break-words font-cormorant text-[15px] leading-6 sm:text-[17px] sm:leading-7" style={{ color: INK }}>
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  );
}

export function TraditionalWedding({ invitation, studioName, photos, shareUrl, showBrand, preview = false, previewNotice }: InvitationViewProps) {
  const content = invitation.content || emptyContent();
  const crops = content.photoCrops || {};
  const byId = new Map(photos.map((photo) => [photo.id, photo]));
  const photoOf = (id: string) => (id ? byId.get(id) : undefined);
  const cover = photoOf(content.coverImageId);
  const logo = photoOf(content.studioLogoId);
  const visible = content.photos.filter((photo) => photo.visible);
  const coupleShot = visible.find((photo) => photo.kind === "couple");
  const couple = coupleShot ? photoOf(coupleShot.photoId) : undefined;
  const used = new Set([content.coverImageId, coupleShot?.photoId || "", content.brideFamily.familyImageId, content.groomFamily.familyImageId].filter(Boolean));
  const gallery = visible.filter((photo) => photo.photoId && !used.has(photo.photoId) && photo.kind !== "cover");
  const bride = content.brideFamily;
  const groom = content.groomFamily;
  const showBride = bride.fatherName || bride.motherName || bride.familyAddress || bride.hometown;
  const showGroom = groom.fatherName || groom.motherName || groom.familyAddress || groom.hometown;
  const groomPhoto = photoOf(groom.familyImageId);
  const bridePhoto = photoOf(bride.familyImageId);
  const events = content.events.filter((event) => event.name || event.venueName || event.date || event.venueAddress);
  const places: WeddingPlace[] = content.places.filter((place) => place.name || place.address || place.mapUrl);
  const stops = places.length
    ? places
    : events
        .filter((event) => event.mapUrl || event.venueAddress || event.venueName)
        .map((event) => ({ id: event.id, name: event.venueName || event.name, address: event.venueAddress, mapUrl: event.mapUrl, imageId: event.imageId, eventId: event.id }));
  const marked = content.calendarHighlightDate || invitation.weddingDate;
  const names = `${invitation.groomName} & ${invitation.brideName}`;
  const thankYouPhoto = couple || cover;

  return (
    <article className="relative mx-auto min-h-screen w-full max-w-[430px]" style={{ background: PAPER, color: INK }}>
      {previewNoticeText(preview, previewNotice) ? (
        <p className="px-4 py-2 text-center text-xs font-semibold text-white" style={{ background: WINE }}>
          {previewNoticeText(preview, previewNotice)}
        </p>
      ) : null}

      <header className="px-8 pb-4 pt-7 text-center">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoSrc(logo, 400)} alt={studioName} className="mx-auto mb-3 h-14 w-auto max-w-[140px] object-contain" />
        ) : null}
        <p className="font-cormorant text-sm uppercase tracking-[0.42em]" style={{ color: WINE }}>
          {studioName}
        </p>
      </header>

      <section className="relative">
        {cover ? <Frame photo={cover} alt={names} crop={crops[cover.id]} className="aspect-[4/5]" /> : <div className="aspect-[4/5]" style={{ background: "#EFE4D6" }} />}
        <div className="absolute inset-x-0 bottom-[9%] px-6 text-center text-white" style={{ textShadow: "0 1px 10px rgba(40, 16, 16, 0.45)" }}>
          {content.invitationTitle ? <p className="font-cormorant text-sm uppercase tracking-[0.32em] text-white/90">{content.invitationTitle}</p> : null}
          <h1 className="mt-1 break-words font-script text-5xl leading-none sm:text-6xl">{names}</h1>
        </div>
      </section>

      {content.introduction ? (
        <section className="px-8 py-8">
          <div className="px-4 py-4 text-center" style={{ background: GOLD }}>
            <p className="whitespace-pre-line font-cormorant text-[17px] leading-7">{content.introduction}</p>
          </div>
        </section>
      ) : null}

      <section className="px-8 pb-8 text-center">
        <p className="break-words font-script text-4xl leading-tight sm:text-5xl" style={{ color: WINE }}>
          {invitation.groomName}
        </p>
        <p className="font-script text-4xl leading-none" style={{ color: GOLD }}>
          &
        </p>
        <p className="break-words font-script text-4xl leading-tight sm:text-5xl" style={{ color: WINE }}>
          {invitation.brideName}
        </p>
      </section>

      {couple ? (
        <section>
          <Frame photo={couple} alt={coupleShot?.caption || names} crop={crops[couple.id]} className="aspect-[4/5]" />
          {coupleShot?.caption ? <p className="px-8 py-3 text-center font-cormorant text-lg">{coupleShot.caption}</p> : null}
        </section>
      ) : null}

      {content.invitationMessage || content.invitationFrom || content.invitationNote ? (
        <section className="px-8 py-8 text-center">
          {content.invitationMessage ? <p className="whitespace-pre-line font-cormorant text-[18px] leading-8">{content.invitationMessage}</p> : null}
          {content.invitationFrom ? (
            <p className="mt-4 font-script text-3xl" style={{ color: WINE }}>
              {content.invitationFrom}
            </p>
          ) : null}
          {content.invitationNote ? <p className="mt-3 whitespace-pre-line font-cormorant text-base leading-7 text-[#3C2A22]/75">{content.invitationNote}</p> : null}
        </section>
      ) : null}

      {showBride || showGroom ? (
        <section className={`grid gap-8 px-6 pb-8 ${showBride && showGroom ? "grid-cols-2" : ""}`}>
          {showGroom ? <Family title="Nhà trai" father={groom.fatherName} mother={groom.motherName} address={groom.familyAddress} hometown={groom.hometown} /> : null}
          {showBride ? <Family title="Nhà gái" father={bride.fatherName} mother={bride.motherName} address={bride.familyAddress} hometown={bride.hometown} /> : null}
        </section>
      ) : null}

      {groomPhoto ? (
        <section>
          <Frame photo={groomPhoto} alt="Nhà trai" crop={crops[groomPhoto.id]} className="aspect-[4/5]" />
        </section>
      ) : null}
      {bridePhoto ? (
        <section>
          <Frame photo={bridePhoto} alt="Nhà gái" crop={crops[bridePhoto.id]} className="aspect-[4/5]" />
        </section>
      ) : null}

      {events.length ? (
        <section className="py-8">
          {events.map((event) => {
            const image = photoOf(event.imageId);
            return (
              <article key={event.id} className="pb-8 text-center last:pb-0">
                {image ? <Frame photo={image} alt={event.name || event.venueName} crop={crops[image.id]} className="mb-5 aspect-[4/3]" /> : null}
                <div className="px-8">
                  <p className="font-cormorant text-sm uppercase tracking-[0.28em]" style={{ color: WINE }}>
                    {eventTypeLabel(event.type)}
                  </p>
                  {event.name ? <h2 className="mt-1 font-script text-4xl" style={{ color: WINE }}>{event.name}</h2> : null}
                  <p className="mt-2 font-cormorant text-lg leading-7">{[event.date ? longDate(event.date) : "", event.startTime].filter(Boolean).join(" · ")}</p>
                  {event.venueName ? <p className="mt-1 font-cormorant text-xl">{event.venueName}</p> : null}
                  {event.venueAddress ? <p className="mt-1 font-cormorant text-base leading-7 text-[#3C2A22]/75">{event.venueAddress}</p> : null}
                </div>
              </article>
            );
          })}
        </section>
      ) : null}

      {content.calendarEnabled && marked ? (
        <section className="px-6 py-6">
          <Month iso={marked} />
          {invitation.weddingDate ? <p className="mt-4 text-center font-cormorant text-lg capitalize">{longDate(invitation.weddingDate)}</p> : null}
        </section>
      ) : null}

      {content.countdownEnabled && invitation.weddingDate ? (
        <section className="px-6 pb-8">
          <Countdown date={invitation.weddingDate} time={countdownClock(invitation)} />
        </section>
      ) : null}

      {gallery.length ? (
        <section className="grid grid-cols-2 gap-3 px-5 py-4">
          {gallery.map((item) => {
            const photo = photoOf(item.photoId);
            if (!photo) return null;
            return (
              <figure key={item.photoId}>
                <Frame photo={photo} alt={item.caption || names} crop={crops[photo.id]} className="aspect-[3/4]" />
                {item.caption ? <figcaption className="px-1 py-2 text-center font-cormorant text-base leading-5">{item.caption}</figcaption> : null}
              </figure>
            );
          })}
        </section>
      ) : null}

      {stops.length ? (
        <section>
          {stops.map((stop) => {
            const image = photoOf(stop.imageId);
            const linked = stop.mapUrl.startsWith("https://");
            return (
              <article key={stop.id} className="text-center text-white" style={{ background: WINE }}>
                <div className="relative">
                  {image ? <Frame photo={image} alt={stop.name || "Địa điểm"} crop={crops[image.id]} className="aspect-[16/10]" /> : <div className="h-16" />}
                  {linked ? (
                    <a href={stop.mapUrl} target="_blank" rel="noreferrer" className="absolute left-1/2 top-1/2 grid h-[4.5rem] w-[4.5rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-center font-cormorant text-[13px] leading-4" style={{ color: WINE }}>
                      Chỉ đường
                    </a>
                  ) : null}
                </div>
                <div className="px-8 py-6">
                  {stop.name ? <h2 className="font-script text-4xl">{stop.name}</h2> : null}
                  {stop.address ? <p className="mt-2 font-cormorant text-lg leading-7 text-white/85">{stop.address}</p> : null}
                  {linked && !image ? (
                    <a href={stop.mapUrl} target="_blank" rel="noreferrer" className="mx-auto mt-4 grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full bg-white text-center font-cormorant text-[13px] leading-4" style={{ color: WINE }}>
                      Chỉ đường
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </section>
      ) : null}

      {shareUrl ? (
        <section className="px-10 py-10 text-center">
          <p className="font-script text-4xl" style={{ color: WINE }}>
            {content.invitationTitle || names}
          </p>
          <div className="mx-auto mt-4 w-[220px] p-4" style={{ background: WINE }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&color=ffffff&bgcolor=7C1E2B&margin=0&data=${encodeURIComponent(shareUrl)}`} alt="Mã QR thiệp cưới" width={220} height={220} className="w-full" />
          </div>
          <p className="mt-3 font-cormorant text-lg">Quét mã để mở thiệp</p>
        </section>
      ) : null}

      {content.closingMessage ? (
        <section className="px-8 py-10 text-center">
          <p className="font-script text-6xl" style={{ color: WINE }}>
            Thank you
          </p>
          <p className="mx-auto mt-3 max-w-[280px] whitespace-pre-line font-cormorant text-[17px] leading-7">{content.closingMessage}</p>
          {thankYouPhoto ? <Frame photo={thankYouPhoto} alt={names} crop={crops[thankYouPhoto.id]} className="mx-auto mt-6 aspect-[4/5] max-w-[240px]" /> : null}
          <p className="mt-4 font-script text-4xl" style={{ color: WINE }}>
            {names}
          </p>
        </section>
      ) : null}

      {showBrand ? <p className="pb-16 text-center font-cormorant text-sm tracking-wide text-[#3C2A22]/50">Thiệp tạo trên PICORA</p> : <div className="h-16" />}
      <MusicButton
        url={invitation.musicUrl}
        className={
          preview
            ? "sticky bottom-4 z-20 ml-auto mr-4 mt-4 block w-fit rounded-full bg-[#7C1E2B] px-4 py-2 text-[12px] font-semibold tracking-wide text-white"
            : "fixed bottom-5 right-5 z-20 rounded-full bg-[#7C1E2B] px-4 py-2 text-[12px] font-semibold tracking-wide text-white"
        }
      />
    </article>
  );
}
