"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { VIETQR_BANKS } from "@/lib/billing";
import { VB_ASSETS } from "@/lib/vintage-burgundy-assets";

export interface GiftAccount {
  key: string;
  role: string;
  name: string;
  bankId: string;
  bankAccount: string;
  bankHolder: string;
  qrImage?: string;
}

function qrUrl(account: GiftAccount): string {
  if (account.qrImage) return account.qrImage;
  const params = new URLSearchParams();
  if (account.bankHolder) params.set("accountName", account.bankHolder);
  return `https://img.vietqr.io/image/${encodeURIComponent(account.bankId)}-${encodeURIComponent(account.bankAccount)}-qr_only.png?${params}`;
}

function bankName(id: string): string {
  return VIETQR_BANKS.find((bank) => bank.id === id)?.shortName || id;
}

async function saveQr(account: GiftAccount) {
  const url = qrUrl(account);
  try {
    const blob = await (await fetch(url)).blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `qr-mung-cuoi-${account.bankHolder || account.key}.png`.replace(/\s+/g, "-").toLowerCase();
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } catch {
    window.open(url, "_blank", "noopener");
  }
}

function Sparkle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`vb-gift-sparkle pointer-events-none absolute z-[3] text-[#c9a14a] ${className}`} aria-hidden="true">
      <path d="M12 2c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z" fill="currentColor" />
    </svg>
  );
}

function GiftModal({ accounts, compact, onClose }: { accounts: GiftAccount[]; compact: boolean; onClose: () => void }) {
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
    <div className="vb-lightbox fixed inset-0 z-[90] grid place-items-center bg-black/55 p-4 backdrop-blur-[2px]" onClick={onClose} role="dialog" aria-modal="true" aria-label="Hộp quà mừng">
      <div
        className={`vb-gift-modal flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-2xl bg-[#fdf6ec] shadow-[0_24px_60px_rgb(0_0_0/0.35)] ${
          compact ? "max-w-[24rem]" : "max-w-[32rem]"
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={`relative shrink-0 bg-[#5a1218] px-12 text-center ${compact ? "py-6" : "py-4"}`}>
          <p className={`font-playfair font-semibold uppercase tracking-[0.06em] text-[#fdf6ec] ${compact ? "text-[20px]" : "text-lg"}`}>Hộp quà mừng</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className={`absolute right-3 grid h-8 w-8 place-items-center rounded-full text-[#fdf6ec]/85 transition hover:bg-white/10 hover:text-white ${
              compact ? "top-3" : "top-1/2 -translate-y-1/2"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        {accounts.length ? (
          <div
            className={`grid min-h-0 overflow-y-auto px-5 pb-6 pt-5 ${
              compact ? "grid-cols-1 gap-y-7" : accounts.length > 1 ? "grid-cols-2 gap-x-4 gap-y-6" : "grid-cols-1 gap-y-6"
            }`}
          >
            {accounts.map((account) => (
              <div key={account.key} className="flex min-w-0 flex-col items-center text-center">
                <p className={`w-full truncate font-playfair text-[#5a1218] ${compact ? "text-[14px]" : "text-[13px]"}`}>
                  {account.role} - <span className="uppercase">{account.name}</span>
                </p>
                <div className={`mt-4 w-full rounded-2xl bg-white p-2.5 shadow-[0_6px_18px_rgb(77_20_23/0.14)] ${compact ? "max-w-[8rem]" : "max-w-[9.5rem]"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrUrl(account)} alt={`Mã QR mừng cưới ${account.role}`} className="aspect-square w-full object-contain" loading="lazy" />
                </div>
                {!account.qrImage && account.bankId ? <p className="mt-2.5 font-lora text-[11px] text-[#4d1417]/70">{bankName(account.bankId)}</p> : null}
                {!account.qrImage && account.bankAccount ? <p className="mt-0.5 font-lora text-[12px] tracking-wide text-[#4d1417]">{account.bankAccount}</p> : null}
                {!account.qrImage && account.bankHolder ? <p className="mt-0.5 w-full truncate font-lora text-[11.5px] font-semibold text-[#4d1417]">{account.bankHolder}</p> : null}
                <button
                  type="button"
                  onClick={() => saveQr(account)}
                  className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#5a1218]/10 px-3 py-1 font-lora text-[11px] font-medium text-[#5a1218] transition hover:bg-[#5a1218]/20"
                >
                  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
                  </svg>
                  Lưu QR
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="px-6 py-8 text-center font-lora text-[13px] leading-6 text-[#4d1417]/75">
            Chưa có thông tin ngân hàng. Nhập ngân hàng và số tài khoản ở mục Nhà trai, Nhà gái để hiện mã QR mừng cưới.
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}

export function VbGiftBox({ accounts }: { accounts: GiftAccount[] }) {
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const openBox = () => {
    const frame = root.current?.closest(".vb-theme")?.parentElement;
    setCompact(Math.min(frame?.clientWidth ?? window.innerWidth, window.innerWidth) < 560);
    setOpen(true);
  };

  return (
    <div ref={root} className="text-center">
      <h2 className="font-playfair text-[clamp(16px,5cqw,20px)] font-semibold uppercase tracking-[0.08em] text-[#4d1417]">Hộp quà mừng</h2>
      <button
        type="button"
        onClick={openBox}
        aria-label="Mở hộp quà mừng"
        className="group relative mx-auto mt-[clamp(1.25rem,6cqw,2rem)] block aspect-[5/4] w-[min(82%,20rem)] cursor-pointer"
      >
        <Sparkle className="left-[12%] top-[4%] h-[clamp(0.6rem,2.6cqw,0.8rem)] w-[clamp(0.6rem,2.6cqw,0.8rem)]" />
        <Sparkle className="right-[10%] top-[12%] h-[clamp(0.8rem,3.4cqw,1rem)] w-[clamp(0.8rem,3.4cqw,1rem)] [animation-delay:-1.2s]" />
        <Sparkle className="bottom-[10%] left-[6%] h-[clamp(0.5rem,2.2cqw,0.7rem)] w-[clamp(0.5rem,2.2cqw,0.7rem)] [animation-delay:-0.6s]" />
        <span className="vb-gift-envelope vb-gift-envelope-left absolute left-[14%] top-[2%] z-[2] w-[42%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={VB_ASSETS.giftCard} alt="" className="w-full drop-shadow-[0_14px_20px_rgb(77_20_23/0.28)] transition-transform duration-300 group-hover:-rotate-[4deg]" />
        </span>
        <span className="vb-gift-envelope vb-gift-envelope-right absolute right-[16%] top-[13%] z-[1] w-[37%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={VB_ASSETS.giftCard} alt="" className="w-full -scale-x-100 drop-shadow-[0_14px_20px_rgb(77_20_23/0.28)] transition-transform duration-300 group-hover:rotate-[4deg]" />
        </span>
      </button>
      <p className="mt-[clamp(1rem,5cqw,1.5rem)] font-playfair text-[clamp(12px,3.4cqw,14px)] italic text-[#4d1417]/70">Nhấn để mở</p>
      {open ? <GiftModal accounts={accounts} compact={compact} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
