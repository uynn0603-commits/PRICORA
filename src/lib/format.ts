export function parseISODate(value?: string | null): Date | null {
  if (!value) return null;
  if (typeof value === "string" && value.length >= 10 && value[4] === "-") {
    const [year, month, day] = value.slice(0, 10).split("-").map(Number);
    if (!year || !month || !day) return null;
    return new Date(year, month - 1, day);
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function daysUntil(value?: string | null): number | null {
  const target = parseISODate(value);
  if (!target) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function formatDate(value?: string | null): string {
  const date = parseISODate(value);
  if (!date) return "—";
  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
}

export function formatLongDate(value?: string | null): string {
  const date = parseISODate(value);
  if (!date) return "—";
  return `${date.getDate()} tháng ${date.getMonth() + 1}, ${date.getFullYear()}`;
}

export const VN_WEEKDAY_LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

export const VN_MONTH_OPTIONS = Array.from({ length: 12 }, (_, month) => ({
  value: String(month),
  label: `Tháng ${month + 1}`,
}));

export function vnMonthYearLabel(year: number, month: number): string {
  return `Tháng ${month + 1} năm ${year}`;
}

/** Monday-first grid cells for a calendar month picker. */
export function calendarMonthCells(year: number, month: number): Array<{ date: Date; inMonth: boolean }> {
  const cells: Array<{ date: Date; inMonth: boolean }> = [];
  const startPad = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();
  for (let i = 0; i < startPad; i++) {
    const day = daysInPrev - startPad + i + 1;
    cells.push({ date: new Date(year, month - 1, day), inMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ date: new Date(year, month, day), inMonth: true });
  }
  let next = 1;
  while (cells.length % 7 !== 0) cells.push({ date: new Date(year, month + 1, next++), inMonth: false });
  while (cells.length < 42) cells.push({ date: new Date(year, month + 1, next++), inMonth: false });
  return cells;
}

// Stored values stay in English so existing data and template suggestions keep working;
// only the label shown on screen is translated.
export const OCCASION_LABELS: Record<string, string> = {
  Wedding: "Cưới",
  "Pre-wedding": "Pre-wedding",
  Personal: "Cá nhân",
  Portrait: "Chân dung",
  Graduation: "Tốt nghiệp",
  Event: "Sự kiện",
  Other: "Khác",
};

export function occasionLabel(value?: string): string {
  return (value && OCCASION_LABELS[value]) || value || "";
}

export function formatBytes(bytes = 0): string {
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }
  const digits = value >= 10 || index === 0 ? 0 : 1;
  return `${value.toFixed(digits)} ${units[index]}`;
}

const UNITS: Record<string, string> = { photo: "ảnh", album: "album", day: "ngày", file: "tệp" };

export function plural(count: number, word: string): string {
  return `${count.toLocaleString("vi-VN")} ${UNITS[word] || word}`;
}

export function initials(name = ""): string {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "V";
  const chars = parts.length === 1 ? parts[0].slice(0, 2) : `${parts[0][0]}${parts[parts.length - 1][0]}`;
  return chars.toUpperCase();
}

export function slugify(value?: string | null): string {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function frameLabel(index: number, total: number): string {
  return `${String(index + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`;
}

export function expiryPhrase(days: number | null): string {
  if (days == null) return "Không giới hạn";
  if (days < 0) return "Đã hết hạn";
  if (days === 0) return "Hết hạn hôm nay";
  return `Còn ${days} ngày`;
}

export function isHex(value?: string | null): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(String(value || ""));
}

export function formDirty(current: unknown, original: unknown): boolean {
  return JSON.stringify(current) !== JSON.stringify(original);
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
