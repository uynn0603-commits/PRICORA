"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { HouseFillCard } from "@/components/invitations/HouseFillCard";
import { TextField } from "@/components/ui/fields";
import { LogoLockup } from "@/components/ui/Logo";
import { api, ApiError, errorMessage } from "@/lib/api";
import { formDirty } from "@/lib/format";
import { emptyFillValues, type InvitationFillValues } from "@/lib/invitation-fill";
import { uploadGiftQr } from "@/lib/store";
import { ui } from "@/lib/ui";
import { useTitle } from "@/lib/use-store";

const PAGE = "min-h-screen bg-[#FBF7F2] px-4 py-10 text-[#2C241C]";
const CARD = "rounded-2xl border border-[#E8DFD4] bg-white shadow-[0_16px_40px_rgba(80,50,20,0.06)]";
const MUTED = "text-[#8A7F74]";
const LIGHT = {
  colorScheme: "light",
  ["--color-canvas"]: "#FBF7F2",
  ["--color-surface"]: "#ffffff",
  ["--color-surface-raised"]: "#ffffff",
  ["--color-ink"]: "#2C241C",
  ["--color-mist"]: "#8A7F74",
  ["--color-line"]: "#E8DFD4",
} as const;

interface FillResponse {
  studioName: string;
  closed: boolean;
  form: InvitationFillValues;
}

export function FillForm({ token }: { token: string }) {
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);
  const [closed, setClosed] = useState(false);
  const [studioName, setStudioName] = useState("");
  const [form, setForm] = useState<InvitationFillValues>(emptyFillValues);
  const [original, setOriginal] = useState<InvitationFillValues>(emptyFillValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useTitle(studioName ? `Điền thiệp · ${studioName}` : "Điền thiệp · PICORA");

  useEffect(() => {
    let ignore = false;
    void api<FillResponse>(`/public/invitation-fill/${encodeURIComponent(token)}`)
      .then((data) => {
        if (ignore) return;
        setStudioName(data.studioName);
        setForm(data.form);
        setOriginal(data.form);
        setClosed(data.closed);
        setReady(true);
      })
      .catch((caught) => {
        if (ignore) return;
        if (caught instanceof ApiError && caught.status === 404) setMissing(true);
        else setError(errorMessage(caught, "Không mở được form điền thiệp."));
        setReady(true);
      });
    return () => {
      ignore = true;
    };
  }, [token]);

  const set = <K extends keyof InvitationFillValues>(key: K, value: InvitationFillValues[K]) => {
    setSaved(false);
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setErrors({});
    if (!form.groomName.trim() || !form.brideName.trim()) {
      setErrors({
        ...(form.groomName.trim() ? {} : { groomName: "Vui lòng nhập tên chú rể." }),
        ...(form.brideName.trim() ? {} : { brideName: "Vui lòng nhập tên cô dâu." }),
      });
      return;
    }
    setBusy(true);
    try {
      const data = await api<FillResponse>(`/public/invitation-fill/${encodeURIComponent(token)}`, { method: "PUT", body: form });
      setForm(data.form);
      setOriginal(data.form);
      setClosed(data.closed);
      setSaved(true);
    } catch (caught) {
      setError(errorMessage(caught));
    }
    setBusy(false);
  };

  if (!ready) return null;
  if (missing) {
    return (
      <main className={`grid ${PAGE} place-items-center text-center`} style={LIGHT}>
        <div className={`${CARD} max-w-md p-8`}>
          <p className="font-playfair text-3xl">Form không khả dụng</p>
          <p className={`mt-3 text-sm leading-relaxed ${MUTED}`}>Liên kết không đúng hoặc studio đã xóa thiệp này. Hãy liên hệ studio để nhận link mới.</p>
        </div>
      </main>
    );
  }

  const dirty = formDirty(form, original);

  return (
    <FillShell>
      <LogoLockup size={36} />
      <h1 className="mt-8 font-playfair text-3xl">Điền thông tin thiệp</h1>
      <p className={`mt-2 text-sm leading-relaxed ${MUTED}`}>
        {studioName ? `${studioName} gửi form này để bạn điền thông tin cưới.` : "Studio gửi form này để bạn điền thông tin cưới."} Nhà trai và nhà gái tách riêng để điền ngày giờ, địa điểm và bản đồ.
      </p>
      {closed ? (
        <div className={`${CARD} mt-8 p-6 sm:p-7`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B0894A]">Form đã đóng</p>
          <p className="mt-2 font-playfair text-2xl leading-snug">Studio đang tạm ngưng</p>
          <p className={`mt-3 text-sm leading-relaxed ${MUTED}`}>Form điền tạm đóng. Nếu cần chỉnh thêm, hãy liên hệ studio.</p>
        </div>
      ) : (
        <form className="mt-8 space-y-5" onSubmit={(event) => void submit(event)}>
          <section className={`${CARD} space-y-4 p-5 sm:p-6`}>
            <p className="text-sm font-semibold">Cô dâu & chú rể</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField id="groom" label="Chú rể" required value={form.groomName} error={errors.groomName} onChange={(event) => set("groomName", event.target.value)} />
              <TextField id="bride" label="Cô dâu" required value={form.brideName} error={errors.brideName} onChange={(event) => set("brideName", event.target.value)} />
            </div>
          </section>
          <div className="grid gap-5 lg:grid-cols-2">
            <HouseFillCard who="groom" form={form} onChange={set} onUpload={(file) => uploadGiftQr(file, token)} />
            <HouseFillCard who="bride" form={form} onChange={set} onUpload={(file) => uploadGiftQr(file, token)} />
          </div>
          {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
          {saved && !dirty ? <p className="text-sm font-medium text-emerald-700">Đã gửi cho studio. Bạn có thể mở lại link này để sửa thêm.</p> : null}
          <button type="submit" disabled={busy || !dirty} className={`${ui.primary} h-11 w-full`}>
            {busy ? "Đang gửi..." : "Gửi cho studio"}
          </button>
        </form>
      )}
    </FillShell>
  );
}

function FillShell({ children }: { children: ReactNode }) {
  return (
    <main className={PAGE} style={LIGHT}>
      <div className="mx-auto w-full max-w-5xl">{children}</div>
    </main>
  );
}
