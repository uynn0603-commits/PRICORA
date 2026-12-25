"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { ApiError, api, errorMessage } from "@/lib/api";
import { trackLanding } from "@/lib/landing";

const EMPTY = { studioName: "", contactName: "", phone: "", email: "", preferredTime: "", note: "" };

export function DemoModal({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const set = (key: keyof typeof EMPTY, value: string) => setValues((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    const next: Record<string, string> = {};
    if (values.studioName.trim().length < 2) next.studioName = "Nhập tên studio.";
    if (values.contactName.trim().length < 2) next.contactName = "Nhập người liên hệ.";
    if (!/^\+?[0-9][0-9\s.-]{7,18}$/.test(values.phone.trim())) next.phone = "Số điện thoại chưa đúng.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = "Email chưa đúng.";
    if (values.preferredTime.trim().length < 2) next.preferredTime = "Cho biết thời gian mong muốn.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await api<{ id: string }>("/public/demo-requests", { body: values });
      trackLanding("demo_form_submit");
      setDone(true);
    } catch (error) {
      const fieldErrors = error instanceof ApiError ? error.data?.errors : undefined;
      if (fieldErrors) setErrors(fieldErrors);
      setFormError(errorMessage(error, "Chưa gửi được lịch demo. Vui lòng thử lại."));
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div className="ld-modal-back" onClick={(event) => event.target === event.currentTarget && !busy && onClose()}>
      <div className="ld-modal" role="dialog" aria-modal="true" aria-labelledby="demo-title">
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <div>
            <h2 id="demo-title">Đặt lịch demo</h2>
            <p className="ld-micro">Để lại thông tin. PICORA chỉ xác nhận khi yêu cầu đã được ghi nhận.</p>
          </div>
          <button type="button" className="ld-menu" onClick={onClose} aria-label="Đóng" disabled={busy}>
            <X size={16} />
          </button>
        </div>
        {done ? (
          <p className="ld-success" style={{ marginTop: 18 }}>
            Đã nhận lịch demo. PICORA sẽ liên hệ theo số điện thoại hoặc email bạn vừa gửi.
          </p>
        ) : (
          <form onSubmit={submit} noValidate>
            <Field label="Tên studio" value={values.studioName} error={errors.studioName} onChange={(value) => set("studioName", value)} />
            <Field label="Người liên hệ" value={values.contactName} error={errors.contactName} onChange={(value) => set("contactName", value)} />
            <Field label="Số điện thoại" value={values.phone} error={errors.phone} onChange={(value) => set("phone", value)} type="tel" />
            <Field label="Email" value={values.email} error={errors.email} onChange={(value) => set("email", value)} type="email" />
            <Field label="Thời gian mong muốn" value={values.preferredTime} error={errors.preferredTime} onChange={(value) => set("preferredTime", value)} placeholder="Ví dụ: Thứ tư tuần sau, buổi sáng" />
            <label className="ld-field">
              <span>Ghi chú</span>
              <textarea rows={3} value={values.note} onChange={(event) => set("note", event.target.value)} />
            </label>
            {formError ? <p className="ld-error">{formError}</p> : null}
            <button type="submit" className="ld-btn ld-btn-primary" style={{ width: "100%", marginTop: 16 }} disabled={busy}>
              {busy ? "Đang gửi..." : "Gửi lịch demo"}
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}

function Field({
  label,
  value,
  error,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="ld-field">
      <span>{label}</span>
      <input type={type} value={value} placeholder={placeholder} aria-invalid={Boolean(error)} onChange={(event) => onChange(event.target.value)} />
      {error ? <p className="ld-error">{error}</p> : null}
    </label>
  );
}
