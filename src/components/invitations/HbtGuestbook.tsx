"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, errorMessage } from "@/lib/api";
import { WISH_MESSAGE_MAX, WISH_NAME_MAX, type InvitationWish } from "@/lib/types";

const SUGGESTIONS = [
  "Chúc mừng ngày vui của hai bạn, trăm năm hạnh phúc bền lâu!",
  "Đẹp đôi quá! Chúc hai bạn sống bên nhau đầu bạc răng long.",
  "Mừng hạnh phúc hai bạn! Chúc gia đình nhỏ luôn đầy ắp tiếng cười.",
  "Chúc cô dâu chú rể luôn giữ được nụ cười này mãi mãi về sau.",
  "Chúc hai bạn bách niên giai lão, sớm có thiên thần nhỏ nhé!",
  "Mong rằng tình yêu của hai bạn là nguồn sức mạnh vượt qua mọi thử thách.",
];

const SAMPLE_WISHES: InvitationWish[] = [
  { id: "sample-1", name: "Huy", message: SUGGESTIONS[5], createdAt: "2026-07-23T13:10:44.000Z" },
  { id: "sample-2", name: "Tú Cầu Lông", message: "Về chung một nhà, cùng nhau già đi nhé", createdAt: "2026-04-07T06:44:05.000Z" },
  { id: "sample-3", name: "Tuấn đội bóng", message: "Chúc tổ ấm mới ngập tràn niềm vui và tiếng cười", createdAt: "2026-04-07T06:43:50.000Z" },
  { id: "sample-4", name: "Anh Hùng", message: "Chúc hai em trăm năm hạnh phúc, vợ chồng đồng lòng <3", createdAt: "2026-04-07T06:42:24.000Z" },
];

function stamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const time = date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  return `${time} ${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}

export function HbtGuestbook({ invitationId, preview }: { invitationId: string; preview: boolean }) {
  const [wishes, setWishes] = useState<InvitationWish[]>(preview ? SAMPLE_WISHES : []);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const nextSuggestion = useRef(0);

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

  const suggest = () => {
    setMessage(SUGGESTIONS[nextSuggestion.current % SUGGESTIONS.length]);
    nextSuggestion.current += 1;
  };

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

  return (
    <div className="hb-guestbook-inner">
      <h2 className="hb-section-title">Sổ lưu bút</h2>
      <form className="hb-guestbook-card" onSubmit={submit}>
        <input className="hb-field h-11" value={name} onChange={(event) => setName(event.target.value)} maxLength={WISH_NAME_MAX} placeholder="Nhập tên của bạn*" aria-label="Tên của bạn" />
        <textarea
          className="hb-field min-h-[5.5rem] resize-y py-2.5 leading-relaxed"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={WISH_MESSAGE_MAX}
          rows={3}
          placeholder="Nhập lời chúc của bạn*"
          aria-label="Lời chúc"
        />
        {error ? <p className="font-lora text-[12px] text-[#9b2c2c]">{error}</p> : null}
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={suggest} className="hb-suggest" aria-label="Gợi ý lời chúc" title="Gợi ý lời chúc">
            🪄
          </button>
          <button type="submit" disabled={sending || !name.trim() || !message.trim()} className="hb-btn-solid">
            {sending ? "Đang gửi..." : "Gửi lời chúc"}
          </button>
        </div>
      </form>

      {wishes.length ? (
        <ul className="hb-wish-list">
          {wishes.map((wish) => (
            <li key={wish.id} className="hb-wish">
              <div className="flex items-baseline justify-between gap-3">
                <p className="hb-wish-name">{wish.name}</p>
                <p className="hb-wish-time">{stamp(wish.createdAt)}</p>
              </div>
              <p className="hb-wish-message">{wish.message}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-center font-cormorant text-[15px] italic text-[var(--hb-text-secondary)]">Hãy là người đầu tiên gửi lời chúc đến cô dâu chú rể.</p>
      )}
    </div>
  );
}
