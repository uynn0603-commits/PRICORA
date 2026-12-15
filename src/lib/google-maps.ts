const AT = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,(\d+(?:\.\d+)?)z)?/;
const BANG = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/;
const PAIR = /^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/;
const PLACE_PATH = /\/maps\/place\/([^/@]+)/i;

function embedAt(lat: string, lng: string, zoom = "16"): string {
  return `https://maps.google.com/maps?q=${lat},${lng}&z=${zoom}&output=embed`;
}

function embedQuery(query: string, zoom = "15"): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&output=embed`;
}

function pair(value: string | null): [string, string] | null {
  if (!value) return null;
  const match = value.trim().match(PAIR);
  return match ? [match[1], match[2]] : null;
}

/** Turn a pasted Google Maps share link into an iframe src. Falls back to a text search. */
export function mapsEmbedSrc(mapUrl: string, fallbackQuery = ""): string {
  const fromLink = embedFromMapUrl(mapUrl);
  if (fromLink) return fromLink;
  return fallbackQuery ? embedQuery(fallbackQuery) : "";
}

/** Prefer the original pin the guest pasted; otherwise search by venue text. */
export function mapsDirectionsHref(mapUrl: string, fallbackQuery = ""): string {
  if (mapUrl.startsWith("https://")) return mapUrl;
  if (fallbackQuery) return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fallbackQuery)}`;
  return "";
}

function embedFromMapUrl(url: string): string {
  if (!url.startsWith("https://")) return "";
  if (url.includes("/maps/embed") || /[?&]output=embed(?:&|$)/.test(url)) return url;
  try {
    const parsed = new URL(url);
    const at = url.match(AT);
    if (at) return embedAt(at[1], at[2], at[3] ? String(Math.round(Number(at[3]))) : "16");
    const bang = url.match(BANG);
    if (bang) return embedAt(bang[1], bang[2]);
    const ll = pair(parsed.searchParams.get("ll")) || pair(parsed.searchParams.get("center"));
    if (ll) return embedAt(ll[0], ll[1]);
    const q = parsed.searchParams.get("q") || parsed.searchParams.get("query") || parsed.searchParams.get("destination") || "";
    const qPair = pair(q);
    if (qPair) return embedAt(qPair[0], qPair[1]);
    if (q) return embedQuery(q);
    const place = url.match(PLACE_PATH);
    if (place) return embedQuery(decodeURIComponent(place[1].replace(/\+/g, " ")));
  } catch {
    return "";
  }
  return "";
}
