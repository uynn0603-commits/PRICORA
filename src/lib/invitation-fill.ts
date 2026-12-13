import {
  emptyEvent,
  giftModeLabel,
  giftModeOf,
  joinParentNames,
  normalizeContent,
  type GiftMode,
  type InvitationContent,
  type InvitationDraft,
  type WeddingEvent,
} from "@/lib/invitation-content";

export interface InvitationFillValues {
  groomName: string;
  brideName: string;
  groomFather: string;
  groomMother: string;
  brideFather: string;
  brideMother: string;
  groomCeremonyDate: string;
  groomCeremonyTime: string;
  groomPartyDate: string;
  groomPartyTime: string;
  groomVenue: string;
  groomAddress: string;
  groomMapUrl: string;
  brideCeremonyDate: string;
  brideCeremonyTime: string;
  bridePartyDate: string;
  bridePartyTime: string;
  brideVenue: string;
  brideAddress: string;
  brideMapUrl: string;
  groomGiftMode: GiftMode | "";
  groomBankId: string;
  groomBankAccount: string;
  groomBankHolder: string;
  groomBankQrKey: string;
  brideGiftMode: GiftMode | "";
  brideBankId: string;
  brideBankAccount: string;
  brideBankHolder: string;
  brideBankQrKey: string;
}

export interface InvitationFillFieldChange {
  key: keyof InvitationFillValues;
  label: string;
  from: string;
  to: string;
}

export interface InvitationFillChange {
  at: string;
  fields: InvitationFillFieldChange[];
}

const FILL_EVENTS = [
  { type: "ceremony", name: "Lễ thành hôn", date: "groomCeremonyDate", time: "groomCeremonyTime", venue: "groomVenue", address: "groomAddress", map: "groomMapUrl" },
  { type: "groom-party", name: "Ăn cỗ nhà trai", date: "groomPartyDate", time: "groomPartyTime", venue: "groomVenue", address: "groomAddress", map: "groomMapUrl" },
  { type: "vu-quy", name: "Lễ vu quy", date: "brideCeremonyDate", time: "brideCeremonyTime", venue: "brideVenue", address: "brideAddress", map: "brideMapUrl" },
  { type: "bride-party", name: "Ăn cỗ nhà gái", date: "bridePartyDate", time: "bridePartyTime", venue: "brideVenue", address: "brideAddress", map: "brideMapUrl" },
] as const;

export const FILL_EVENT_TYPES = new Set<string>(FILL_EVENTS.map((item) => item.type));

export const FILL_FIELDS: Array<{ key: keyof InvitationFillValues; label: string }> = [
  { key: "groomName", label: "Chú rể" },
  { key: "brideName", label: "Cô dâu" },
  { key: "groomFather", label: "Bố chú rể" },
  { key: "groomMother", label: "Mẹ chú rể" },
  { key: "brideFather", label: "Bố cô dâu" },
  { key: "brideMother", label: "Mẹ cô dâu" },
  { key: "groomCeremonyDate", label: "Ngày lễ thành hôn nhà trai" },
  { key: "groomCeremonyTime", label: "Giờ lễ thành hôn nhà trai" },
  { key: "groomPartyDate", label: "Ngày ăn cỗ nhà trai" },
  { key: "groomPartyTime", label: "Giờ ăn cỗ nhà trai" },
  { key: "groomVenue", label: "Địa điểm nhà trai" },
  { key: "groomAddress", label: "Địa chỉ nhà trai" },
  { key: "groomMapUrl", label: "Bản đồ nhà trai" },
  { key: "brideCeremonyDate", label: "Ngày lễ vu quy nhà gái" },
  { key: "brideCeremonyTime", label: "Giờ lễ vu quy nhà gái" },
  { key: "bridePartyDate", label: "Ngày ăn cỗ nhà gái" },
  { key: "bridePartyTime", label: "Giờ ăn cỗ nhà gái" },
  { key: "brideVenue", label: "Địa điểm nhà gái" },
  { key: "brideAddress", label: "Địa chỉ nhà gái" },
  { key: "brideMapUrl", label: "Bản đồ nhà gái" },
  { key: "groomGiftMode", label: "Hộp quà chú rể" },
  { key: "groomBankId", label: "Ngân hàng chú rể" },
  { key: "groomBankAccount", label: "STK chú rể" },
  { key: "groomBankHolder", label: "Chủ TK chú rể" },
  { key: "groomBankQrKey", label: "Ảnh QR chú rể" },
  { key: "brideGiftMode", label: "Hộp quà cô dâu" },
  { key: "brideBankId", label: "Ngân hàng cô dâu" },
  { key: "brideBankAccount", label: "STK cô dâu" },
  { key: "brideBankHolder", label: "Chủ TK cô dâu" },
  { key: "brideBankQrKey", label: "Ảnh QR cô dâu" },
];

const EMPTY: InvitationFillValues = {
  groomName: "",
  brideName: "",
  groomFather: "",
  groomMother: "",
  brideFather: "",
  brideMother: "",
  groomCeremonyDate: "",
  groomCeremonyTime: "",
  groomPartyDate: "",
  groomPartyTime: "",
  groomVenue: "",
  groomAddress: "",
  groomMapUrl: "",
  brideCeremonyDate: "",
  brideCeremonyTime: "",
  bridePartyDate: "",
  bridePartyTime: "",
  brideVenue: "",
  brideAddress: "",
  brideMapUrl: "",
  groomGiftMode: "",
  groomBankId: "",
  groomBankAccount: "",
  groomBankHolder: "",
  groomBankQrKey: "",
  brideGiftMode: "",
  brideBankId: "",
  brideBankAccount: "",
  brideBankHolder: "",
  brideBankQrKey: "",
};

export function emptyFillValues(): InvitationFillValues {
  return { ...EMPTY };
}

function eventOf(events: WeddingEvent[], type: string): WeddingEvent | undefined {
  return events.find((event) => event.type === type);
}

function locationOf(...events: Array<WeddingEvent | undefined>) {
  const venue = events.find((event) => event?.venueName)?.venueName || "";
  const address = events.find((event) => event?.venueAddress)?.venueAddress || "";
  const mapUrl = events.find((event) => event?.mapUrl)?.mapUrl || "";
  return { venue, address, mapUrl };
}

export function fillFromInvitation(
  invitation: Pick<InvitationDraft, "groomName" | "brideName" | "weddingDate" | "weddingTime" | "venue" | "address" | "mapUrl" | "content">,
): InvitationFillValues {
  const family = invitation.content;
  const events = family.events;
  const ceremony = eventOf(events, "ceremony");
  const groomParty = eventOf(events, "groom-party");
  const vuQuy = eventOf(events, "vu-quy");
  const brideParty = eventOf(events, "bride-party");
  const groomPlace = locationOf(ceremony, groomParty);
  const bridePlace = locationOf(vuQuy, brideParty);
  return {
    groomName: invitation.groomName,
    brideName: invitation.brideName,
    groomFather: family.groomFamily.fatherName,
    groomMother: family.groomFamily.motherName,
    brideFather: family.brideFamily.fatherName,
    brideMother: family.brideFamily.motherName,
    groomCeremonyDate: ceremony?.date || invitation.weddingDate,
    groomCeremonyTime: ceremony?.startTime || invitation.weddingTime,
    groomPartyDate: groomParty?.date || "",
    groomPartyTime: groomParty?.startTime || "",
    groomVenue: groomPlace.venue || invitation.venue,
    groomAddress: groomPlace.address || invitation.address,
    groomMapUrl: groomPlace.mapUrl || invitation.mapUrl,
    brideCeremonyDate: vuQuy?.date || "",
    brideCeremonyTime: vuQuy?.startTime || "",
    bridePartyDate: brideParty?.date || "",
    bridePartyTime: brideParty?.startTime || "",
    brideVenue: bridePlace.venue,
    brideAddress: bridePlace.address,
    brideMapUrl: bridePlace.mapUrl,
    groomGiftMode: giftModeOf(family.groomFamily),
    groomBankId: family.groomFamily.bankId,
    groomBankAccount: family.groomFamily.bankAccount,
    groomBankHolder: family.groomFamily.bankHolder,
    groomBankQrKey: family.groomFamily.bankQrKey,
    brideGiftMode: giftModeOf(family.brideFamily),
    brideBankId: family.brideFamily.bankId,
    brideBankAccount: family.brideFamily.bankAccount,
    brideBankHolder: family.brideFamily.bankHolder,
    brideBankQrKey: family.brideFamily.bankQrKey,
  };
}

function fillDisplay(key: keyof InvitationFillValues, value: string): string {
  if (key === "groomBankQrKey" || key === "brideBankQrKey") return value.trim() ? "Đã tải ảnh QR" : "";
  if (key === "groomGiftMode" || key === "brideGiftMode") return giftModeLabel(value as GiftMode | "");
  return value;
}

export function diffFill(before: InvitationFillValues, after: InvitationFillValues): InvitationFillFieldChange[] {
  return FILL_FIELDS.flatMap((field) => {
    const from = before[field.key].trim();
    const to = after[field.key].trim();
    return from === to ? [] : [{ key: field.key, label: field.label, from: fillDisplay(field.key, from), to: fillDisplay(field.key, to) }];
  });
}

export function parseFillChanges(value: unknown): InvitationFillChange[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const row = item as Record<string, unknown>;
    const at = String(row.at || "");
    const fields = Array.isArray(row.fields)
      ? row.fields.flatMap((entry) => {
          if (!entry || typeof entry !== "object" || Array.isArray(entry)) return [];
          const field = entry as Record<string, unknown>;
          const key = FILL_FIELDS.find((item) => item.key === field.key)?.key;
          if (!key) return [];
          return [{ key, label: String(field.label || ""), from: String(field.from || ""), to: String(field.to || "") }];
        })
      : [];
    return at && fields.length ? [{ at, fields }] : [];
  });
}

export function pendingFillKeys(changes: InvitationFillChange[], seenAt: string): Set<keyof InvitationFillValues> {
  const seen = seenAt ? Date.parse(seenAt) : 0;
  const keys = new Set<keyof InvitationFillValues>();
  for (const change of changes) {
    const at = Date.parse(change.at);
    if (!Number.isNaN(at) && seen && at <= seen) continue;
    for (const field of change.fields) keys.add(field.key);
  }
  return keys;
}

function upsertFillEvents(events: WeddingEvent[], values: InvitationFillValues): WeddingEvent[] {
  const next = [...events];
  const claimed = new Set<string>();
  for (const spec of FILL_EVENTS) {
    const date = values[spec.date].trim();
    const startTime = values[spec.time].trim();
    const venueName = values[spec.venue].trim();
    const venueAddress = values[spec.address].trim();
    const mapUrl = values[spec.map].trim();
    const filled = Boolean(date || startTime || venueName || venueAddress || mapUrl);
    const index = next.findIndex((event) => event.type === spec.type && !claimed.has(event.id));
    if (index >= 0) {
      claimed.add(next[index].id);
      next[index] = {
        ...next[index],
        type: spec.type,
        name: next[index].name || spec.name,
        date,
        startTime,
        venueName,
        venueAddress,
        mapUrl,
      };
      continue;
    }
    if (!filled) continue;
    next.push({ ...emptyEvent(), type: spec.type, name: spec.name, date, startTime, venueName, venueAddress, mapUrl });
  }
  return next;
}

export function applyFillToContent(content: InvitationContent, values: InvitationFillValues): InvitationContent {
  const next = normalizeContent({
    ...content,
    groomFamily: {
      ...content.groomFamily,
      fatherName: values.groomFather,
      motherName: values.groomMother,
      giftMode: values.groomGiftMode,
      bankId: values.groomBankId,
      bankAccount: values.groomBankAccount,
      bankHolder: values.groomBankHolder,
      bankQrKey: values.groomBankQrKey,
    },
    brideFamily: {
      ...content.brideFamily,
      fatherName: values.brideFather,
      motherName: values.brideMother,
      giftMode: values.brideGiftMode,
      bankId: values.brideBankId,
      bankAccount: values.brideBankAccount,
      bankHolder: values.brideBankHolder,
      bankQrKey: values.brideBankQrKey,
    },
  });
  return normalizeContent({ ...next, events: upsertFillEvents(next.events, values) });
}

export function fillColumns(values: InvitationFillValues, content: InvitationContent) {
  return {
    groom_name: values.groomName,
    bride_name: values.brideName,
    groom_parents: joinParentNames(content.groomFamily),
    bride_parents: joinParentNames(content.brideFamily),
    wedding_date: values.groomCeremonyDate || values.brideCeremonyDate || values.groomPartyDate || values.bridePartyDate || null,
    wedding_time: values.groomCeremonyTime || values.brideCeremonyTime || values.groomPartyTime || values.bridePartyTime,
    venue: values.groomVenue || values.brideVenue,
    address: values.groomAddress || values.brideAddress,
    map_url: values.groomMapUrl || values.brideMapUrl,
  };
}

export function applyFillToDraft(draft: InvitationDraft, values: InvitationFillValues): InvitationDraft {
  const content = applyFillToContent(draft.content, values);
  const columns = fillColumns(values, content);
  return {
    ...draft,
    groomName: columns.groom_name,
    brideName: columns.bride_name,
    groomParents: columns.groom_parents,
    brideParents: columns.bride_parents,
    weddingDate: columns.wedding_date || "",
    weddingTime: columns.wedding_time,
    venue: columns.venue,
    address: columns.address,
    mapUrl: columns.map_url,
    content,
  };
}
