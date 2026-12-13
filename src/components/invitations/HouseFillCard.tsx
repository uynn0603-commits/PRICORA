"use client";

import { type CSSProperties, type ReactNode } from "react";
import { GiftBankFields } from "@/components/invitations/GiftBankFields";
import { TextField } from "@/components/ui/fields";
import { applyTraditionalMirror, emptyFamily, type FamilySide, type InvitationDraft } from "@/lib/invitation-content";
import { applyFillToDraft, fillFromInvitation, type InvitationFillValues } from "@/lib/invitation-fill";
import { uploadGiftQr } from "@/lib/store";

type GiftKey = "giftMode" | "bankId" | "bankAccount" | "bankHolder" | "bankQrKey";

const GIFT_KEY: Record<GiftKey, { groom: keyof InvitationFillValues; bride: keyof InvitationFillValues }> = {
  giftMode: { groom: "groomGiftMode", bride: "brideGiftMode" },
  bankId: { groom: "groomBankId", bride: "brideBankId" },
  bankAccount: { groom: "groomBankAccount", bride: "brideBankAccount" },
  bankHolder: { groom: "groomBankHolder", bride: "brideBankHolder" },
  bankQrKey: { groom: "groomBankQrKey", bride: "brideBankQrKey" },
};

const HOUSE = {
  groom: {
    title: "Nhà trai",
    hint: "Lễ thành hôn, ăn cỗ và bản đồ bên chú rể",
    ceremony: "Lễ thành hôn",
    party: "Ăn cỗ nhà trai",
    father: "Bố chú rể",
    mother: "Mẹ chú rể",
    wrap: "border-[#B7C9DE] bg-[#EAF1F8]",
    badge: "bg-[#2F5D8C] text-white",
    line: "border-[#C5D4EA]",
  },
  bride: {
    title: "Nhà gái",
    hint: "Lễ vu quy, ăn cỗ và bản đồ bên cô dâu",
    ceremony: "Lễ vu quy",
    party: "Ăn cỗ nhà gái",
    father: "Bố cô dâu",
    mother: "Mẹ cô dâu",
    wrap: "border-[#E0B8C2] bg-[#F8ECEF]",
    badge: "bg-[#8A3D52] text-white",
    line: "border-[#E8C9D1]",
  },
} as const;

const LIGHT = {
  colorScheme: "light",
  ["--brand-canvas"]: "#FBF7F2",
  ["--brand-surface"]: "#ffffff",
  ["--brand-surface-raised"]: "#ffffff",
  ["--brand-ink"]: "#2C241C",
  ["--brand-mist"]: "#8A7F74",
  ["--brand-line"]: "#E8DFD4",
} as CSSProperties;

function bankSide(form: InvitationFillValues, who: "groom" | "bride"): FamilySide {
  return {
    ...emptyFamily(),
    giftMode: form[`${who}GiftMode`],
    bankId: form[`${who}BankId`],
    bankAccount: form[`${who}BankAccount`],
    bankHolder: form[`${who}BankHolder`],
    bankQrKey: form[`${who}BankQrKey`],
  };
}

function Mark({ on, children }: { on?: boolean; children: ReactNode }) {
  if (!on) return children;
  return (
    <div className="rounded-xl ring-2 ring-amber-400/80 ring-offset-2 ring-offset-white">
      {children}
      <p className="mt-1 text-xs font-semibold text-amber-800">Khách vừa sửa</p>
    </div>
  );
}

export function HouseFillCard({
  who,
  form,
  onChange,
  onUpload,
  marks,
  extras,
  footer,
  giftPrefix,
}: {
  who: "groom" | "bride";
  form: InvitationFillValues;
  onChange: <K extends keyof InvitationFillValues>(key: K, value: InvitationFillValues[K]) => void;
  onUpload?: (file: File) => Promise<string>;
  marks?: Set<string>;
  extras?: ReactNode;
  footer?: ReactNode;
  giftPrefix?: string;
}) {
  const look = HOUSE[who];
  const ceremonyDate = who === "groom" ? "groomCeremonyDate" : "brideCeremonyDate";
  const ceremonyTime = who === "groom" ? "groomCeremonyTime" : "brideCeremonyTime";
  const partyDate = who === "groom" ? "groomPartyDate" : "bridePartyDate";
  const partyTime = who === "groom" ? "groomPartyTime" : "bridePartyTime";
  const venue = who === "groom" ? "groomVenue" : "brideVenue";
  const address = who === "groom" ? "groomAddress" : "brideAddress";
  const mapUrl = who === "groom" ? "groomMapUrl" : "brideMapUrl";
  const father = who === "groom" ? "groomFather" : "brideFather";
  const mother = who === "groom" ? "groomMother" : "brideMother";

  return (
    <section className={`space-y-4 rounded-2xl border p-4 sm:p-5 ${look.wrap}`} style={LIGHT}>
      <div>
        <p className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${look.badge}`}>{look.title}</p>
        <p className="mt-2 text-sm text-[#2C241C]/65">{look.hint}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Mark on={marks?.has(father)}>
          <TextField id={`${who}-father`} label={look.father} value={form[father]} onChange={(event) => onChange(father, event.target.value)} />
        </Mark>
        <Mark on={marks?.has(mother)}>
          <TextField id={`${who}-mother`} label={look.mother} value={form[mother]} onChange={(event) => onChange(mother, event.target.value)} />
        </Mark>
      </div>
      {extras}
      <div className={`space-y-4 border-t pt-4 ${look.line}`}>
        <p className="text-sm font-semibold text-[#2C241C]">{look.ceremony}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Mark on={marks?.has(ceremonyDate) || (who === "groom" && marks?.has("weddingDate"))}>
            <TextField id={`${who}-ceremony-date`} label="Ngày" type="date" value={form[ceremonyDate]} onChange={(event) => onChange(ceremonyDate, event.target.value)} />
          </Mark>
          <Mark on={marks?.has(ceremonyTime) || (who === "groom" && marks?.has("weddingTime"))}>
            <TextField id={`${who}-ceremony-time`} label="Giờ" type="time" value={form[ceremonyTime]} onChange={(event) => onChange(ceremonyTime, event.target.value)} />
          </Mark>
        </div>
      </div>
      <div className={`space-y-4 border-t pt-4 ${look.line}`}>
        <p className="text-sm font-semibold text-[#2C241C]">{look.party}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Mark on={marks?.has(partyDate)}>
            <TextField id={`${who}-party-date`} label="Ngày" type="date" value={form[partyDate]} onChange={(event) => onChange(partyDate, event.target.value)} />
          </Mark>
          <Mark on={marks?.has(partyTime)}>
            <TextField id={`${who}-party-time`} label="Giờ" type="time" value={form[partyTime]} onChange={(event) => onChange(partyTime, event.target.value)} />
          </Mark>
        </div>
      </div>
      <div className={`space-y-4 border-t pt-4 ${look.line}`}>
        <p className="text-sm font-semibold text-[#2C241C]">Địa điểm & bản đồ</p>
        <Mark on={marks?.has(venue) || (who === "groom" && marks?.has("venue"))}>
          <TextField id={`${who}-venue`} label="Địa điểm" value={form[venue]} onChange={(event) => onChange(venue, event.target.value)} />
        </Mark>
        <Mark on={marks?.has(address) || (who === "groom" && marks?.has("address"))}>
          <TextField id={`${who}-address`} label="Địa chỉ" value={form[address]} onChange={(event) => onChange(address, event.target.value)} />
        </Mark>
        <Mark on={marks?.has(mapUrl) || (who === "groom" && marks?.has("mapUrl"))}>
          <TextField id={`${who}-map`} label="Link Google Maps" value={form[mapUrl]} placeholder="https://maps.google.com/..." onChange={(event) => onChange(mapUrl, event.target.value)} />
        </Mark>
      </div>
      <div className={`space-y-3 border-t pt-4 ${look.line}`}>
        <p className="text-sm font-semibold text-[#2C241C]">Hộp quà mừng</p>
        <Mark on={["GiftMode", "BankId", "BankAccount", "BankHolder", "BankQrKey"].some((field) => marks?.has(`${who}${field}`))}>
          <GiftBankFields
            prefix={giftPrefix || `fill-${who}`}
            side={bankSide(form, who)}
            onUpload={onUpload}
            onChange={(field, value) => onChange(GIFT_KEY[field][who], value)}
          />
        </Mark>
      </div>
      {footer}
    </section>
  );
}

export function StudioHouseFields({
  draft,
  onChange,
  marks,
  extras,
  footer,
}: {
  draft: InvitationDraft;
  onChange: (recipe: (current: InvitationDraft) => InvitationDraft) => void;
  marks?: Set<string>;
  extras?: { groom?: ReactNode; bride?: ReactNode };
  footer?: { groom?: ReactNode; bride?: ReactNode };
}) {
  const form = fillFromInvitation(draft);
  const set = <K extends keyof InvitationFillValues>(key: K, value: InvitationFillValues[K]) => {
    onChange((current) => applyTraditionalMirror(applyFillToDraft(current, { ...fillFromInvitation(current), [key]: value })));
  };
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <HouseFillCard who="groom" form={form} onChange={set} onUpload={uploadGiftQr} marks={marks} extras={extras?.groom} footer={footer?.groom} giftPrefix="studio-groom" />
      <HouseFillCard who="bride" form={form} onChange={set} onUpload={uploadGiftQr} marks={marks} extras={extras?.bride} footer={footer?.bride} giftPrefix="studio-bride" />
    </div>
  );
}
