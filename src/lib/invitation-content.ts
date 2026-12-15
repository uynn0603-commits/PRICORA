import type { InvitationStatus } from "@/lib/types";

export const TRADITIONAL_TEMPLATE_ID = "traditional-wedding";

export const EVENT_TYPES = [
  { id: "engagement", label: "Lễ ăn hỏi" },
  { id: "ceremony", label: "Lễ thành hôn" },
  { id: "vu-quy", label: "Lễ vu quy" },
  { id: "groom-party", label: "Ăn cỗ nhà trai" },
  { id: "bride-party", label: "Ăn cỗ nhà gái" },
  { id: "reception", label: "Tiệc báo hỷ" },
  { id: "other", label: "Khác" },
] as const;

export const PHOTO_KINDS = [
  { id: "cover", label: "Ảnh bìa" },
  { id: "couple", label: "Ảnh cô dâu chú rể" },
  { id: "family", label: "Ảnh gia đình" },
  { id: "memory", label: "Ảnh kỷ niệm" },
  { id: "gallery", label: "Ảnh gallery" },
] as const;

const EVENT_TYPE_IDS = new Set<string>(EVENT_TYPES.map((item) => item.id));
const PHOTO_KIND_IDS = new Set<string>(PHOTO_KINDS.map((item) => item.id));
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const HTTPS = /^https:\/\/\S+$/;
const MUSIC_KEY =
  /^(studios\/[A-Za-z0-9_-]+\/invitations\/music-[A-Za-z0-9_.-]+\.mp3|platform\/music\/[A-Za-z0-9_.-]+\.mp3)$/i;

export function isStoredMusic(value: string): boolean {
  return MUSIC_KEY.test(value);
}

export function isMusicValue(value: string): boolean {
  return !value || HTTPS.test(value) || isStoredMusic(value);
}

export function musicSrc(value: string): string {
  if (!value) return "";
  if (HTTPS.test(value) || value.startsWith("/")) return value;
  return isStoredMusic(value) ? `/api/media/file/${value}` : "";
}

export const LIMITS = { photos: 24, events: 8, places: 8 } as const;

export const GIFT_MODES = [
  { id: "off", label: "Không hiện" },
  { id: "vietqr", label: "Mã VietQR" },
  { id: "image", label: "Ảnh QR tải lên" },
] as const;

export type GiftMode = (typeof GIFT_MODES)[number]["id"];

export interface FamilySide {
  fatherName: string;
  motherName: string;
  familyAddress: string;
  hometown: string;
  familyImageId: string;
  giftMode: GiftMode | "";
  bankId: string;
  bankAccount: string;
  bankHolder: string;
  bankQrKey: string;
}

export interface WeddingEvent {
  id: string;
  name: string;
  type: string;
  date: string;
  startTime: string;
  venueName: string;
  venueAddress: string;
  mapUrl: string;
  imageId: string;
}

export interface InvitationPhoto {
  photoId: string;
  caption: string;
  kind: string;
  visible: boolean;
}

export const CROP_ASPECTS = [
  { id: "portrait", label: "Dọc", ratio: 2 / 3 },
  { id: "square", label: "Vuông", ratio: 1 },
  { id: "landscape", label: "Ngang", ratio: 3 / 2 },
] as const;

export type CropAspect = (typeof CROP_ASPECTS)[number]["id"];

/** Crop window as fractions of the source image (0–1). */
export interface PhotoCrop {
  aspect: CropAspect;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WeddingPlace {
  id: string;
  name: string;
  address: string;
  mapUrl: string;
  imageId: string;
  eventId: string;
}

export interface InvitationContent {
  invitationTitle: string;
  introduction: string;
  coverImageId: string;
  /** Cropped 1:1 JPEG key used for social link previews (og:image). */
  shareImageKey: string;
  studioLogoId: string;
  brideFamily: FamilySide;
  groomFamily: FamilySide;
  events: WeddingEvent[];
  invitationMessage: string;
  invitationFrom: string;
  invitationNote: string;
  closingMessage: string;
  photos: InvitationPhoto[];
  countdownEnabled: boolean;
  calendarEnabled: boolean;
  calendarHighlightDate: string;
  places: WeddingPlace[];
  houseMode: HouseMode;
  /** Display crop per album photo id. Original files stay untouched. */
  photoCrops: Record<string, PhotoCrop>;
  /** Set only on the per-house view built by invitationForHouse; never stored. */
  viewHouse?: House;
}

export type HouseMode = "combined" | "split";
export type House = "groom" | "bride";

export const HOUSES: Array<{ id: House; label: string; param: string }> = [
  { id: "groom", label: "Nhà trai", param: "trai" },
  { id: "bride", label: "Nhà gái", param: "gai" },
];

export interface InvitationDraft {
  albumId: string;
  status: InvitationStatus;
  templateId: string;
  groomName: string;
  brideName: string;
  groomParents: string;
  brideParents: string;
  weddingDate: string;
  weddingTime: string;
  venue: string;
  address: string;
  mapUrl: string;
  message: string;
  thankYou: string;
  musicUrl: string;
  photoIds: string[];
  content: InvitationContent;
}

function clip(value: unknown, max: number): string {
  return String(value ?? "").trim().slice(0, max);
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function side(value: unknown): FamilySide {
  const row = record(value);
  return {
    fatherName: clip(row.fatherName, 80),
    motherName: clip(row.motherName, 80),
    familyAddress: clip(row.familyAddress, 240),
    hometown: clip(row.hometown, 120),
    familyImageId: clip(row.familyImageId, 80),
    giftMode: giftModeValue(row.giftMode),
    bankId: clip(row.bankId, 20),
    bankAccount: clip(row.bankAccount, 30).replace(/\s+/g, ""),
    bankHolder: clip(row.bankHolder, 80).toUpperCase(),
    bankQrKey: clip(row.bankQrKey, 200),
  };
}

export function emptyFamily(): FamilySide {
  return {
    fatherName: "",
    motherName: "",
    familyAddress: "",
    hometown: "",
    familyImageId: "",
    giftMode: "",
    bankId: "",
    bankAccount: "",
    bankHolder: "",
    bankQrKey: "",
  };
}

function giftModeValue(value: unknown): GiftMode | "" {
  return value === "off" || value === "vietqr" || value === "image" ? value : "";
}

export function giftModeOf(side: FamilySide): GiftMode {
  if (side.giftMode === "off" || side.giftMode === "vietqr" || side.giftMode === "image") return side.giftMode;
  if (side.bankQrKey) return "image";
  if (side.bankId && side.bankAccount) return "vietqr";
  return "off";
}

export function giftModeLabel(mode: GiftMode | ""): string {
  return GIFT_MODES.find((item) => item.id === mode)?.label || "Không hiện";
}

export function hasGiftAccount(side: FamilySide): boolean {
  const mode = giftModeOf(side);
  if (mode === "image") return Boolean(side.bankQrKey);
  if (mode === "vietqr") return Boolean(side.bankId && side.bankAccount);
  return false;
}

export function giftQrSrc(key: string): string {
  return key ? `/api/media/file/${key}` : "";
}

export function shareImageSrc(key: string): string {
  return key ? `/api/media/file/${key}` : "";
}

const CROP_ASPECT_IDS = new Set<string>(CROP_ASPECTS.map((item) => item.id));

function unit(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
}

export function parsePhotoCrop(value: unknown): PhotoCrop | null {
  const row = record(value);
  const aspect = clip(row.aspect, 16);
  if (!CROP_ASPECT_IDS.has(aspect)) return null;
  const x = unit(row.x);
  const y = unit(row.y);
  const w = unit(row.w);
  const h = unit(row.h);
  if (w < 0.04 || h < 0.04 || x + w > 1.02 || y + h > 1.02) return null;
  return { aspect: aspect as CropAspect, x, y, w: Math.min(w, 1 - x), h: Math.min(h, 1 - y) };
}

function parsePhotoCrops(value: unknown): Record<string, PhotoCrop> {
  const row = record(value);
  const out: Record<string, PhotoCrop> = {};
  for (const [id, crop] of Object.entries(row)) {
    const key = clip(id, 80);
    const parsed = parsePhotoCrop(crop);
    if (key && parsed) out[key] = parsed;
  }
  return out;
}

/** CSS for an absolutely positioned img that shows only the stored crop window. */
export function photoCropImgStyle(crop: PhotoCrop): { width: string; height: string; left: string; top: string } {
  return {
    width: `${100 / Math.max(crop.w, 0.04)}%`,
    height: `${100 / Math.max(crop.h, 0.04)}%`,
    left: `${(-crop.x / Math.max(crop.w, 0.04)) * 100}%`,
    top: `${(-crop.y / Math.max(crop.h, 0.04)) * 100}%`,
  };
}

export function emptyContent(): InvitationContent {
  return {
    invitationTitle: "",
    introduction: "",
    coverImageId: "",
    shareImageKey: "",
    studioLogoId: "",
    brideFamily: emptyFamily(),
    groomFamily: emptyFamily(),
    events: [],
    invitationMessage: "",
    invitationFrom: "",
    invitationNote: "",
    closingMessage: "",
    photos: [],
    countdownEnabled: true,
    calendarEnabled: true,
    calendarHighlightDate: "",
    places: [],
    houseMode: "combined",
    photoCrops: {},
  };
}

export function newItemId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function eventTypeLabel(id: string): string {
  return EVENT_TYPES.find((item) => item.id === id)?.label || "Khác";
}

export function emptyEvent(): WeddingEvent {
  return { id: newItemId("evt"), name: "", type: "ceremony", date: "", startTime: "", venueName: "", venueAddress: "", mapUrl: "", imageId: "" };
}

export function emptyPlace(): WeddingPlace {
  return { id: newItemId("plc"), name: "", address: "", mapUrl: "", imageId: "", eventId: "" };
}

function eventFilled(event: WeddingEvent): boolean {
  return Boolean(event.name || event.date || event.startTime || event.venueName || event.venueAddress || event.mapUrl || event.imageId);
}

function placeFilled(place: WeddingPlace): boolean {
  return Boolean(place.name || place.address || place.mapUrl || place.imageId);
}

export function normalizeContent(value: unknown, dropEmpty = false): InvitationContent {
  const row = record(value);
  const events = (Array.isArray(row.events) ? row.events : [])
    .slice(0, LIMITS.events)
    .map((item, index) => {
      const event = record(item);
      const type = clip(event.type, 40);
      return {
        id: clip(event.id, 24) || `evt_${index + 1}`,
        name: clip(event.name, 80),
        type: EVENT_TYPE_IDS.has(type) ? type : "other",
        date: DATE_RE.test(clip(event.date, 10)) ? clip(event.date, 10) : "",
        startTime: TIME_RE.test(clip(event.startTime, 5)) ? clip(event.startTime, 5) : "",
        venueName: clip(event.venueName, 160),
        venueAddress: clip(event.venueAddress, 240),
        mapUrl: clip(event.mapUrl, 2000),
        imageId: clip(event.imageId, 80),
      };
    })
    .filter((event) => !dropEmpty || eventFilled(event));
  const places = (Array.isArray(row.places) ? row.places : [])
    .slice(0, LIMITS.places)
    .map((item, index) => {
      const place = record(item);
      return {
        id: clip(place.id, 24) || `plc_${index + 1}`,
        name: clip(place.name, 160),
        address: clip(place.address, 240),
        mapUrl: clip(place.mapUrl, 2000),
        imageId: clip(place.imageId, 80),
        eventId: clip(place.eventId, 24),
      };
    })
    .filter((place) => !dropEmpty || placeFilled(place));
  const photos = (Array.isArray(row.photos) ? row.photos : [])
    .slice(0, LIMITS.photos)
    .map((item) => {
      const photo = record(item);
      const kind = clip(photo.kind, 20);
      return {
        photoId: clip(photo.photoId, 80),
        caption: clip(photo.caption, 160),
        kind: PHOTO_KIND_IDS.has(kind) ? kind : "gallery",
        visible: photo.visible !== false,
      };
    })
    .filter((photo) => photo.photoId);
  const highlight = clip(row.calendarHighlightDate, 10);
  return {
    invitationTitle: clip(row.invitationTitle, 80),
    introduction: clip(row.introduction, 1500),
    coverImageId: clip(row.coverImageId, 80),
    shareImageKey: clip(row.shareImageKey, 200),
    studioLogoId: clip(row.studioLogoId, 80),
    brideFamily: side(row.brideFamily),
    groomFamily: side(row.groomFamily),
    events,
    invitationMessage: clip(row.invitationMessage, 2000),
    invitationFrom: clip(row.invitationFrom, 160),
    invitationNote: clip(row.invitationNote, 500),
    closingMessage: clip(row.closingMessage, 800),
    photos,
    countdownEnabled: row.countdownEnabled !== false,
    calendarEnabled: row.calendarEnabled !== false,
    calendarHighlightDate: DATE_RE.test(highlight) ? highlight : "",
    places,
    houseMode: row.houseMode === "split" ? "split" : "combined",
    photoCrops: parsePhotoCrops(row.photoCrops),
  };
}

export function isBlankContent(content: InvitationContent): boolean {
  const family = (side: FamilySide) =>
    side.fatherName || side.motherName || side.familyAddress || side.hometown || side.familyImageId || side.bankAccount || side.bankQrKey || (side.giftMode && side.giftMode !== "off");
  return !(
    content.invitationTitle ||
    content.introduction ||
    content.coverImageId ||
    content.shareImageKey ||
    content.studioLogoId ||
    family(content.brideFamily) ||
    family(content.groomFamily) ||
    content.events.length ||
    content.invitationMessage ||
    content.invitationFrom ||
    content.invitationNote ||
    content.closingMessage ||
    content.photos.length ||
    content.places.length ||
    content.calendarHighlightDate
  );
}

export function splitParentNames(value: string): { fatherName: string; motherName: string } {
  const parts = String(value ?? "")
    .split(/\s*[·•|,]\s*|\s+và\s+/i)
    .map((part) => part.trim().replace(/^(Ông|Bà)\s+/i, ""))
    .filter(Boolean);
  if (parts.length >= 2) return { fatherName: parts[0].slice(0, 80), motherName: parts.slice(1).join(" ").slice(0, 80) };
  return { fatherName: clip(parts[0] || "", 80), motherName: "" };
}

export function joinParentNames(side: Pick<FamilySide, "fatherName" | "motherName">): string {
  return [side.fatherName, side.motherName].filter(Boolean).join(" · ").slice(0, 160);
}

export function fillFamilyFromParents(content: InvitationContent, groomParents: string, brideParents: string): InvitationContent {
  const groomFilled = Boolean(content.groomFamily.fatherName || content.groomFamily.motherName);
  const brideFilled = Boolean(content.brideFamily.fatherName || content.brideFamily.motherName);
  return {
    ...content,
    groomFamily: groomFilled ? content.groomFamily : { ...content.groomFamily, ...splitParentNames(groomParents) },
    brideFamily: brideFilled ? content.brideFamily : { ...content.brideFamily, ...splitParentNames(brideParents) },
  };
}

export function contentFromLegacy(draft: InvitationDraft): InvitationContent {
  const content = emptyContent();
  content.invitationMessage = draft.message;
  content.closingMessage = draft.thankYou;
  content.coverImageId = draft.photoIds[0] || "";
  content.groomFamily = { ...content.groomFamily, ...splitParentNames(draft.groomParents) };
  content.brideFamily = { ...content.brideFamily, ...splitParentNames(draft.brideParents) };
  if (draft.venue || draft.address || draft.mapUrl || draft.weddingTime) {
    content.events = [
      {
        ...emptyEvent(),
        name: "Lễ thành hôn",
        type: "ceremony",
        date: draft.weddingDate,
        startTime: TIME_RE.test(draft.weddingTime) ? draft.weddingTime : "",
        venueName: draft.venue,
        venueAddress: draft.address,
        mapUrl: draft.mapUrl,
      },
    ];
  }
  content.photos = draft.photoIds.map((photoId, index) => ({
    photoId,
    caption: "",
    kind: index === 0 ? "cover" : index === 1 ? "couple" : "gallery",
    visible: true,
  }));
  return content;
}

export function contentPhotoIds(content: InvitationContent): string[] {
  const ids = [
    content.coverImageId,
    content.studioLogoId,
    content.brideFamily.familyImageId,
    content.groomFamily.familyImageId,
    ...content.events.map((event) => event.imageId),
    ...content.places.map((place) => place.imageId),
    ...content.photos.filter((photo) => photo.visible).map((photo) => photo.photoId),
  ];
  return [...new Set(ids.filter(Boolean))].slice(0, LIMITS.photos);
}

// Keeps the original columns in sync so the list, the public title and the older templates still work.
export function mirroredFields(content: InvitationContent): Pick<InvitationDraft, "groomParents" | "brideParents" | "weddingTime" | "venue" | "address" | "mapUrl" | "message" | "thankYou" | "photoIds"> {
  const event = content.events.find((item) => item.venueName || item.venueAddress || item.mapUrl) || content.events[0];
  const place = content.places.find((item) => item.mapUrl) || content.places[0];
  return {
    groomParents: joinParentNames(content.groomFamily),
    brideParents: joinParentNames(content.brideFamily),
    weddingTime: event?.startTime || "",
    venue: event?.venueName || place?.name || "",
    address: event?.venueAddress || place?.address || "",
    mapUrl: event?.mapUrl || place?.mapUrl || "",
    message: (content.invitationMessage || content.introduction).slice(0, 1000),
    thankYou: content.closingMessage.slice(0, 500),
    photoIds: contentPhotoIds(content),
  };
}

export function applyTraditionalMirror(draft: InvitationDraft): InvitationDraft {
  const content = fillFamilyFromParents(draft.content, draft.groomParents, draft.brideParents);
  const next = { ...draft, content };
  if (next.templateId !== TRADITIONAL_TEMPLATE_ID) {
    return { ...next, groomParents: joinParentNames(next.content.groomFamily), brideParents: joinParentNames(next.content.brideFamily) };
  }
  return { ...next, ...mirroredFields(next.content) };
}

export function countdownClock(draft: Pick<InvitationDraft, "weddingDate" | "content">): string {
  const sameDay = draft.content.events.find((event) => event.date === draft.weddingDate && event.startTime);
  const any = draft.content.events.find((event) => event.startTime);
  return sameDay?.startTime || any?.startTime || "00:00";
}

export function moveItem<T>(list: T[], index: number, delta: number): T[] {
  const next = index + delta;
  if (next < 0 || next >= list.length) return list;
  const copy = list.slice();
  const [item] = copy.splice(index, 1);
  copy.splice(next, 0, item);
  return copy;
}

function familyStarted(side: FamilySide): boolean {
  return Boolean(side.fatherName || side.motherName || side.familyAddress || side.hometown || side.familyImageId);
}

export type GroupId = "general" | "houses" | "events" | "letter" | "photos" | "calendar" | "maps";
export type GroupFill = "empty" | "partial" | "ready";

const HOUSE_EVENT_TYPES = new Set(["ceremony", "vu-quy", "groom-party", "bride-party"]);
const SHARED_RITE_TYPES = ["ceremony", "vu-quy"];
const OWN_EVENT_TYPES: Record<House, string[]> = {
  groom: [...SHARED_RITE_TYPES, "groom-party"],
  bride: [...SHARED_RITE_TYPES, "bride-party"],
};

export function houseFromParam(value: unknown): House | null {
  return HOUSES.find((item) => item.param === value)?.id || null;
}

export function houseLabel(house: House): string {
  return HOUSES.find((item) => item.id === house)?.label || "";
}

type HouseView = Pick<InvitationDraft, "weddingDate" | "weddingTime" | "venue" | "address" | "mapUrl" | "content">;

// One house's thiệp: drops the other house's ceremony, feast and map links.
// Gift QR stays on both thiệp so khách nhà trai / nhà gái đều thấy đủ hai mã.
export function invitationForHouse<T extends HouseView>(invitation: T, house: House): T {
  const content = invitation.content;
  const ceremony = content.events.find((event) => event.type === "ceremony");
  const own = OWN_EVENT_TYPES[house];
  const events = content.events.filter((event) => !HOUSE_EVENT_TYPES.has(event.type) || own.includes(event.type));
  const kept = new Set(events.map((event) => event.id));
  const mine = own.flatMap((type) => events.filter((event) => event.type === type));
  const dated = mine.find((event) => event.date);
  const placed = mine.find((event) => event.venueName || event.venueAddress || event.mapUrl);
  return {
    ...invitation,
    weddingDate: ceremony?.date || invitation.weddingDate,
    weddingTime: ceremony?.startTime || invitation.weddingTime,
    venue: placed ? placed.venueName : invitation.venue,
    address: placed ? placed.venueAddress : invitation.address,
    mapUrl: placed ? placed.mapUrl : invitation.mapUrl,
    content: {
      ...content,
      events,
      places: content.places.filter((place) => !place.eventId || kept.has(place.eventId)),
      calendarHighlightDate: dated?.date || content.calendarHighlightDate,
      viewHouse: house,
    },
  };
}

export function groupFill(group: GroupId, draft: InvitationDraft): GroupFill {
  const content = draft.content;
  if (group === "general") {
    const flags = [content.invitationTitle, draft.brideName, draft.groomName, draft.weddingDate, content.coverImageId].map(Boolean);
    if (flags.every(Boolean)) return "ready";
    if (flags.some(Boolean) || content.introduction || content.studioLogoId || draft.musicUrl) return "partial";
    return "empty";
  }
  if (group === "houses") {
    const houseEvent = content.events.some((event) => HOUSE_EVENT_TYPES.has(event.type) && (event.date || event.startTime || event.venueName || event.venueAddress || event.mapUrl));
    if (familyStarted(content.brideFamily) || familyStarted(content.groomFamily) || houseEvent) return "ready";
    return "empty";
  }
  if (group === "events") return content.events.some((event) => !HOUSE_EVENT_TYPES.has(event.type)) ? "ready" : "empty";
  if (group === "letter") return content.invitationMessage || content.invitationFrom || content.invitationNote || content.closingMessage ? "ready" : "empty";
  if (group === "photos") return content.photos.length ? "ready" : "empty";
  if (group === "calendar") {
    if (!content.calendarEnabled && !content.countdownEnabled) return "empty";
    return draft.weddingDate ? "ready" : "partial";
  }
  return content.places.length ? "ready" : "empty";
}

function known(ids: Set<string> | null | undefined, id: string): boolean {
  return !id || !ids || ids.has(id);
}

// `knownPhotoIds` is null while the album list is still loading. Pass a set to reject photos from another album.
export function fieldErrors(draft: InvitationDraft, knownPhotoIds?: Set<string> | null): Record<string, string> {
  const errors: Record<string, string> = {};
  const traditional = draft.templateId === TRADITIONAL_TEMPLATE_ID;
  const content = traditional ? draft.content : null;
  if (!draft.groomName.trim()) errors.groomName = "Vui lòng nhập họ tên chú rể.";
  if (!draft.brideName.trim()) errors.brideName = "Vui lòng nhập họ tên cô dâu.";
  if (draft.weddingDate && !DATE_RE.test(draft.weddingDate)) errors.weddingDate = "Ngày cưới không hợp lệ.";
  if (draft.musicUrl && !isMusicValue(draft.musicUrl)) errors.musicUrl = "Nhạc nền không hợp lệ. Hãy tải file MP3.";
  if (draft.mapUrl && !HTTPS.test(draft.mapUrl)) errors.mapUrl = "Liên kết bản đồ phải bắt đầu bằng https://.";
  draft.content.events.forEach((event, index) => {
    if (event.mapUrl && !HTTPS.test(event.mapUrl)) errors[`events.${index}.mapUrl`] = "Liên kết bản đồ phải bắt đầu bằng https://.";
    if (event.date && !DATE_RE.test(event.date)) errors[`events.${index}.date`] = "Ngày tổ chức không hợp lệ.";
    if (event.startTime && !TIME_RE.test(event.startTime)) errors[`events.${index}.startTime`] = "Giờ bắt đầu không hợp lệ.";
  });
  if (!content) return errors;

  const ids = contentPhotoIds(content);
  if (ids.length && !draft.albumId) errors.albumId = "Hãy chọn album trước khi chọn ảnh.";
  if (knownPhotoIds && ids.some((id) => !knownPhotoIds.has(id))) errors.albumId = "Một số ảnh không còn trong album. Vui lòng chọn lại.";
  if (content.calendarHighlightDate && !DATE_RE.test(content.calendarHighlightDate)) errors.calendarHighlightDate = "Ngày đánh dấu không hợp lệ.";
  content.places.forEach((place, index) => {
    if (place.mapUrl && !HTTPS.test(place.mapUrl)) errors[`places.${index}.mapUrl`] = "Liên kết bản đồ phải bắt đầu bằng https://.";
  });

  if (draft.status !== "published") return errors;
  if (!content.invitationTitle.trim()) errors.invitationTitle = "Vui lòng nhập tiêu đề thiệp.";
  if (!draft.weddingDate) errors.weddingDate = "Vui lòng nhập ngày lễ thành hôn hoặc lễ vu quy.";
  if (!content.coverImageId) errors.coverImageId = "Vui lòng chọn ảnh bìa.";
  else if (!known(knownPhotoIds, content.coverImageId)) errors.coverImageId = "Ảnh bìa không còn trong album.";
  if (!draft.albumId) errors.albumId = errors.albumId || "Hãy chọn album để lấy ảnh bìa.";
  return errors;
}

export function firstError(errors: Record<string, string>): string {
  return Object.values(errors)[0] || "";
}

export function groupForError(key: string): GroupId {
  if (key.startsWith("events")) return "events";
  if (key.startsWith("places")) return "maps";
  if (key === "calendarHighlightDate") return "calendar";
  if (key === "groomName" || key === "brideName") return "general";
  if (key === "weddingDate" || key.startsWith("bride") || key.startsWith("groom")) return "houses";
  return "general";
}
