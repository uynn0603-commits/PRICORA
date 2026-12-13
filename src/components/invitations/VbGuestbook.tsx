"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/api";
import { WISH_MESSAGE_MAX, WISH_NAME_MAX, type InvitationWish } from "@/lib/types";
import { VB_ASSETS } from "@/lib/vintage-burgundy-assets";

const SUGGESTIONS = [
  "Chúc mừng ngày vui của hai bạn, trăm năm hạnh phúc bền lâu!",
  "Đẹp đôi quá! Chúc hai bạn sống bên nhau đầu bạc răng long.",
  "Mừng hạnh phúc hai bạn! Chúc gia đình nhỏ luôn đầy ắp tiếng cười.",
  "Chúc cô dâu chú rể luôn giữ được nụ cười này mãi mãi về sau.",
  "Chúc hai bạn bách niên giai lão, sớm có thiên thần nhỏ nhé!",
  "Cảm ơn hai bạn đã cho mình được chứng kiến khoảnh khắc hạnh phúc này. Chúc mừng hạnh phúc!",
];

const SAMPLE_WISHES: InvitationWish[] = [
  { id: "sample-1", name: "Duy Khang", message: SUGGESTIONS[0], createdAt: "2026-07-26T05:30:49.000Z" },
  { id: "sample-2", name: "Lan Chi", message: SUGGESTIONS[1], createdAt: "2026-07-26T05:20:12.000Z" },
  { id: "sample-3", name: "Tuấn Anh", message: SUGGESTIONS[2], createdAt: "2026-07-26T05:12:03.000Z" },
  { id: "sample-4", name: "Khánh Vy", message: SUGGESTIONS[3], createdAt: "2026-07-26T05:02:41.000Z" },
];

function stamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const time = date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  return `${time} ${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}

export function VbGuestbook({ invitationId, preview }: { invitationId: string; preview: boolean }) {
  const [wishes, setWishes] = useState<InvitationWish[]>(preview ? SAMPLE_WISHES : []);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (preview || !invitationId) return;
    let alive = true;
    api<{ wishes: InvitationWish[] }>(`/public/invitation-wishes/${encodeURIComponent(invitationId)}`)
      .then((data) => {
        if (alive) setWishes(data.wishes);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [invitationId, preview]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanMessage = message.trim();
    if (!cleanName || !cleanMessage) {
      setError("Vui lòng nhập tên và lời chúc.");
      return;
    }
    setError("");
    if (preview) {
      setWishes((list) => [{ id: `local-${Date.now()}`, name: cleanName, message: cleanMessage, createdAt: new Date().toISOString() }, ...list]);
      setMessage("");
      return;
    }
    setSending(true);
    try {
      const data = await api<{ wish: InvitationWish }>(`/public/invitation-wishes/${encodeURIComponent(invitationId)}`, {
        body: { name: cleanName, message: cleanMessage },
      });
      setWishes((list) => [data.wish, ...list]);
      setMessage("");
    } catch (caught) {
      setError(errorMessage(caught, "Chưa gửi được lời chúc. Vui lòng thử lại."));
    } finally {
      setSending(false);
    }
  };

  const field =
    "w-full rounded-xl border border-[#4d1417]/70 bg-transparent px-4 font-playfair text-[clamp(13px,3.6cqw,15px)] text-[var(--vb-text-primary)] outline-none transition placeholder:text-[var(--vb-text-secondary)]/70 focus:border-[#4d1417] focus:ring-2 focus:ring-[#4d1417]/15";

  return (
    <div>
      <div className="relative">
        <div className="vb-guestbook-card relative rounded-xl px-[clamp(1.25rem,10cqw,2.75rem)] pb-[clamp(1.75rem,7cqw,2.25rem)] pt-[clamp(1.75rem,7cqw,2.25rem)]">
          <h2 className="text-center font-playfair text-[clamp(16px,5cqw,20px)] font-semibold uppercase tracking-[0.08em] text-[#4d1417]">Sổ lưu bút</h2>
          <form className="mt-[clamp(1.1rem,5cqw,1.5rem)] space-y-[clamp(0.75rem,3.5cqw,1rem)]" onSubmit={submit}>
            <input
              className={`${field} h-[clamp(2.6rem,11cqw,2.85rem)]`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={WISH_NAME_MAX}
              placeholder="Nhập tên*"
              aria-label="Tên của bạn"
            />
            <textarea
              className={`${field} min-h-[clamp(3.25rem,14cqw,3.6rem)] resize-y py-3 leading-relaxed`}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={WISH_MESSAGE_MAX}
              rows={1}
              placeholder="Nhập lời chúc*"
              aria-label="Lời chúc"
            />
            {error ? <p className="font-lora text-[12px] text-[#9b2c2c]">{error}</p> : null}
            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={sending || !name.trim() || !message.trim()}
                className="rounded-full bg-[#5a1218] px-[clamp(1.25rem,6cqw,1.6rem)] py-[clamp(0.6rem,2.6cqw,0.7rem)] font-playfair text-[clamp(12px,3.4cqw,14px)] font-semibold uppercase tracking-[0.02em] text-[var(--vb-ivory-light)] shadow-[0_8px_18px_rgb(90_18_24/0.25)] transition hover:bg-[#4a0e14] disabled:opacity-60"
              >
                {sending ? "Đang gửi..." : "Gửi lời chúc"}
              </button>
            </div>
          </form>
        </div>
        <div className="vb-envelope-float vb-envelope-float-flower pointer-events-none absolute -bottom-[12%] -left-[12%] z-[2] w-[46%] @md:-left-[11%] @md:w-[40%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={VB_ASSETS.guestbookFlower} alt="" className="h-auto w-full drop-shadow-[0_8px_14px_rgb(77_20_23/0.18)]" />
        </div>
      </div>

      {wishes.length ? (
        <ul className="vb-guestbook-list mt-[clamp(2rem,9cqw,2.75rem)] max-h-[32rem] space-y-[clamp(0.75rem,3.5cqw,1rem)] overflow-y-auto pr-1">
          {wishes.map((wish) => (
            <li key={wish.id} className="rounded-xl border border-[#4d1417]/25 bg-[#fbf7f1] px-[clamp(1rem,4.5cqw,1.25rem)] py-[clamp(0.85rem,4cqw,1rem)] shadow-[0_2px_8px_rgb(77_20_23/0.05)]">
              <div className="flex items-baseline justify-between gap-3">
                <p className="min-w-0 truncate font-playfair text-[clamp(13px,3.7cqw,15px)] font-semibold text-[#4d1417]">{wish.name}</p>
                <p className="shrink-0 font-playfair text-[clamp(10.5px,2.9cqw,12px)] text-[var(--vb-text-secondary)]">{stamp(wish.createdAt)}</p>
              </div>
              <p className="mt-2 whitespace-pre-line break-words font-playfair text-[clamp(12.5px,3.5cqw,14.5px)] leading-[1.7] text-[#4d1417]/90">{wish.message}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-center font-playfair text-[13px] italic text-[var(--vb-text-secondary)]">Hãy là người đầu tiên gửi lời chúc đến cô dâu chú rể.</p>
      )}
    </div>
  );
}
