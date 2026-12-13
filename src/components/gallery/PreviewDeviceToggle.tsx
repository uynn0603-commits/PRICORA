"use client";

import { Icon } from "@/components/ui/Icon";
import type { Device } from "@/components/template-selector/DevicePreview";

export function PreviewDeviceToggle({
  device,
  onDevice,
  variant = "dark",
}: {
  device: Device;
  onDevice: (device: Device) => void;
  variant?: "dark" | "light";
}) {
  const segment = (value: Device, label: string, iconName: string) => {
    const active = device === value;
    const dark = variant === "dark";
    return (
      <button
        type="button"
        onClick={() => onDevice(value)}
        className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition sm:px-3 ${
          active
            ? dark
              ? "bg-white/15 text-white shadow-sm"
              : "bg-surface text-ink shadow-sm"
            : dark
              ? "text-white/65 hover:bg-white/10 hover:text-white"
              : "text-mist hover:bg-surface/10 hover:text-ink"
        }`}
        aria-pressed={active}
      >
        <Icon name={iconName} className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{label}</span>
      </button>
    );
  };

  const ring = variant === "dark" ? "border-white/15 bg-white/5" : "border-line bg-canvas";

  return (
    <div className={`flex rounded-lg border p-0.5 ${ring}`}>
      {segment("desktop", "Máy tính", "monitor")}
      {segment("mobile", "Điện thoại", "smartphone")}
    </div>
  );
}