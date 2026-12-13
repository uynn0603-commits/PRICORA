/** Preset team brand colors — primary + secondary map to album UI and admin accents. */

export interface BrandPalette {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
}

export const BRAND_PALETTES: BrandPalette[] = [
  { id: "violet", name: "Violet", primaryColor: "#7552F6", secondaryColor: "#C94DEB" },
  { id: "ember", name: "Ember", primaryColor: "#EA580C", secondaryColor: "#FBBF24" },
  { id: "neon", name: "Neon", primaryColor: "#7C3AED", secondaryColor: "#2563EB" },
  { id: "aurora", name: "Aurora", primaryColor: "#4F46E5", secondaryColor: "#9333EA" },
  { id: "dusk", name: "Dusk", primaryColor: "#DB2777", secondaryColor: "#6B21A8" },
  { id: "lagoon", name: "Lagoon", primaryColor: "#0D9488", secondaryColor: "#22C55E" },
  { id: "rose", name: "Rose", primaryColor: "#E11D48", secondaryColor: "#FB7185" },
];

function norm(hex: string): string {
  return hex.trim().toUpperCase();
}

export function findBrandPalette(primary: string, secondary: string): BrandPalette | null {
  const p = norm(primary);
  const s = norm(secondary);
  return BRAND_PALETTES.find((item) => norm(item.primaryColor) === p && norm(item.secondaryColor) === s) || null;
}

export function paletteGradient(primary: string, secondary: string): string {
  return `linear-gradient(135deg, ${primary}, ${secondary})`;
}