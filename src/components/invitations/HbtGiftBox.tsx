"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { VIETQR_BANKS } from "@/lib/billing";
import { HBT_ASSETS } from "@/lib/hoa-ban-trang-assets";
import type { GiftAccount } from "./VbGiftBox";

function qrUrl(account: GiftAccount): string {
  if (account.qrImage) return account.qrImage;
  const params = new URLSearchParams();
  if (account.bankHolder) params.set("accountName", account.bankHolder);
  return `https://img.vietqr.io/image/${encodeURIComponent(account.bankId)}-${encodeURIComponent(account.bankAccount)}-qr_only.png?${params}`;
}

function bankName(id: string): string {
  return VIETQR_BANKS.find((bank) => bank.id === id)?.shortName || id;
}

function Sparkle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`hb-gift-sparkle ${className}`} aria-hidden="true">
      <path d="M12 2c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z" fill="currentColor" />
    </svg>
  );
}

function GiftModal({ accounts, onClose }: { accounts: GiftAccount[]; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[90] grid place-items-center bg-black/55 p-4 backdrop-blur-[2px]" onClick={onClose} role="dialog" aria-modal="true" aria-label="Hộp quà mừng">
      <div className="flex max-h-[calc(100dvh-2rem)] w-full max-w-[26rem] flex-col overflow-hidden rounded-2xl bg-[#fbf8f2] shadow-[0_24px_60px_rgb(0_0_0/0.35)]" onClick={(event) => event.stopPropagation()}>
        <div className="relative shrink-0 bg-[#3f4a24] px-12 py-5 text-center">
          <p className="font-cormorant text-[20px] font-semibold uppercase tracking-[0.12em] text-[#fbf8f2]">Hộp quà mừng</p>
          <button type="button" onClick={onClose} aria-label="Đóng" className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-[#fbf8f2]/85 transition hover:bg-white/10 hover:text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        {accounts.length ? (
          <div className="grid min-h-0 grid-cols-1 gap-y-7 overflow-y-auto px-5 pb-6 pt-5">
            {accounts.map((account) => (
              <div key={account.key} className="flex min-w-0 flex-col items-center text-center">
                <p className="w-full truncate font-cormorant text-[16px] text-[#3f4a24]">
                  {account.role} - <span className="uppercase">{account.name}</span>
                </p>
                <div className="mt-3 w-full max-w-[9rem] rounded-2xl bg-white p-2.5 shadow-[0_6px_18px_rgb(63_74_36/0.16)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrUrl(account)} alt={`Mã QR mừng cưới ${account.role}`} className="aspect-square w-full object-contain" loading="lazy" />
                </div>
                {!account.qrImage && account.bankId ? <p className="mt-2.5 font-lora text-[11px] text-[#3f4a24]/70">{bankName(account.bankId)}</p> : null}
                {!account.qrImage && account.bankAccount ? <p className="mt-0.5 font-lora text-[12px] tracking-wide text-[#3f4a24]">{account.bankAccount}</p> : null}
                {!account.qrImage && account.bankHolder ? <p className="mt-0.5 w-full truncate font-lora text-[11.5px] font-semibold text-[#3f4a24]">{account.bankHolder}</p> : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="px-6 py-8 text-center font-lora text-[13px] leading-6 text-[#3f4a24]/75">
            Chưa có thông tin ngân hàng. Nhập ngân hàng và số tài khoản ở mục Nhà trai, Nhà gái để hiện mã QR mừng cưới.
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}

export function HbtGiftBox({ accounts }: { accounts: GiftAccount[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full text-center">
      <h2 className="hb-section-title">Hộp quà mừng</h2>
      <button type="button" onClick={() => setOpen(true)} aria-label="Mở hộp quà mừng" className="hb-gift-stage group">
        <Sparkle className="left-[22%] top-[0%] h-4 w-4" />
        <Sparkle className="right-[22%] top-[6%] h-2.5 w-2.5 [animation-delay:-1.2s]" />
        <Sparkle className="right-[25%] top-[15%] h-2 w-2 [animation-delay:-0.6s]" />
        <span className="hb-gift-envelope hb-gift-envelope-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={HBT_ASSETS.envelopeArt} alt="" className="w-full origin-bottom transition-transform duration-300 group-hover:-rotate-[4deg]" />
        </span>
        <span className="hb-gift-envelope hb-gift-envelope-right">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={HBT_ASSETS.envelopeArt} alt="" className="w-full origin-bottom transition-transform duration-300 group-hover:rotate-[4deg]" />
        </span>
      </button>
      <p className="hb-gift-hint">Nhấn để mở</p>
      {open ? <GiftModal accounts={accounts} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
