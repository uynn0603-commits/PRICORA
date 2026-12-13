"use client";

import { useRef, useState } from "react";
import { SelectField, TextField } from "@/components/ui/fields";
import { VIETQR_BANKS } from "@/lib/billing";
import { giftModeOf, giftQrSrc, GIFT_MODES, type FamilySide } from "@/lib/invitation-content";
import { ui } from "@/lib/ui";

type BankKey = "giftMode" | "bankId" | "bankAccount" | "bankHolder" | "bankQrKey";

export function GiftBankFields({
  prefix,
  side,
  onChange,
  onUpload,
}: {
  prefix: string;
  side: FamilySide;
  onChange: (key: BankKey, value: string) => void;
  onUpload?: (file: File) => Promise<string>;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const mode = giftModeOf(side);
  const preview = giftQrSrc(side.bankQrKey);

  const pick = async (file?: File) => {
    if (!file || !onUpload) return;
    setError("");
    setBusy(true);
    try {
      const key = await onUpload(file);
      onChange("giftMode", "image");
      onChange("bankQrKey", key);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không tải được ảnh QR.");
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  };

  return (
    <div className="space-y-4">
      <SelectField
        id={`${prefix}-gift-mode`}
        label="Trạng thái hộp quà"
        value={mode}
        options={GIFT_MODES.map((item) => ({ value: item.id, label: item.label }))}
        onChange={(event) => onChange("giftMode", event.target.value)}
      />
      {mode === "vietqr" ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <SelectField
            id={`${prefix}-bank`}
            label="Ngân hàng nhận quà"
            value={side.bankId}
            options={[{ value: "", label: "Chọn ngân hàng" }, ...VIETQR_BANKS.map((bank) => ({ value: bank.id, label: bank.shortName }))]}
            onChange={(event) => onChange("bankId", event.target.value)}
          />
          <TextField id={`${prefix}-account`} label="Số tài khoản" inputMode="numeric" value={side.bankAccount} onChange={(event) => onChange("bankAccount", event.target.value.replace(/\s+/g, ""))} />
          <TextField id={`${prefix}-holder`} label="Chủ tài khoản" value={side.bankHolder} onChange={(event) => onChange("bankHolder", event.target.value.toUpperCase())} />
        </div>
      ) : null}
      {mode === "image" ? (
        <div>
          <p className={ui.label}>Ảnh mã QR</p>
          <button
            type="button"
            disabled={busy || !onUpload}
            onClick={() => input.current?.click()}
            className="relative flex min-h-[9rem] w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-line bg-canvas px-4 py-6 text-sm text-mist transition hover:border-primary/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Ảnh QR đã tải" className="max-h-40 w-auto object-contain" />
            ) : (
              <span>{busy ? "Đang tải ảnh..." : "Tải ảnh mã QR từ app ngân hàng"}</span>
            )}
          </button>
          {preview ? (
            <button type="button" className="mt-2 text-sm font-semibold text-mist hover:text-ink" onClick={() => onChange("bankQrKey", "")}>
              Gỡ ảnh QR
            </button>
          ) : null}
          {error ? <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p> : null}
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => void pick(event.target.files?.[0])} />
        </div>
      ) : null}
    </div>
  );
}
