/** Static design assets for the Vintage Burgundy invitation (folder: public/invitations/mau-1). */

export const VINTAGE_BURGUNDY_TEMPLATE_ID = "vintage-burgundy";

const ROOT = "/invitations/mau-1";

export const VB_ASSETS = {
  envelopeBackground: `${ROOT}/envelope-background.webp`,
  envelopeCover: `${ROOT}/envelope-cover.webp`,
  paperNote: `${ROOT}/papernote-background.webp`,
  castle: `${ROOT}/castle-background.webp`,
  flowerCluster: `${ROOT}/flower2-decoration.webp`,
  flowerSide: `${ROOT}/minimalism_darkred.webp`,
  timeline: {
    cook: `${ROOT}/cook.webp`,
    cake: `${ROOT}/cake.webp`,
    camera: `${ROOT}/camera.webp`,
  },
  giftEnvelopes: [
    `${ROOT}/abd329aeb24dfdb5db34be2cd39ccbe4b5b0f943f66a89f8c855b2d615cc4e24.webp`,
    `${ROOT}/e13655d0de07f307824d9dd1ad5a399434ebc0c016d86aaa4c1bde7452a4abb1.webp`,
  ],
} as const;

export function vbAsset(path: string): string {
  return path;
}