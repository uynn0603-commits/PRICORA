/** Theme-aware badges, alerts, and stat chips (light + dark). */

export const badge = {
  emerald: "border border-emerald-500/40 bg-emerald-500/18 text-emerald-900 dark:border-emerald-400/45 dark:bg-emerald-500/22 dark:text-emerald-100",
  amber: "border border-amber-500/35 bg-amber-500/15 text-amber-900 dark:text-amber-100",
  rose: "border border-rose-500/35 bg-rose-500/15 text-rose-800 dark:text-rose-200",
  violet: "border border-violet-500/35 bg-violet-500/15 text-violet-800 dark:text-violet-200",
} as const;

export const alert = {
  emerald: "border border-emerald-500/35 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100",
  amber: "border border-amber-500/35 bg-amber-500/10 text-amber-950 dark:text-amber-100",
  rose: "border border-rose-500/35 bg-rose-500/10 text-rose-900 dark:text-rose-100",
} as const;

export const statTone = {
  violet: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  emerald: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  amber: "bg-amber-500/15 text-amber-800 dark:text-amber-200",
  rose: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
} as const;

/** Segmented control — active segment */
export const segmentActive = "bg-contrast text-contrast-fg shadow-sm";

export const hoverRose = "text-rose-600 hover:bg-rose-500/10 dark:hover:bg-rose-500/15";