/** Static design assets for the Vintage Burgundy invitation (folder: public/invitations/mau-1). */

export const VINTAGE_BURGUNDY_TEMPLATE_ID = "vintage-burgundy";

const ROOT = "/invitations/mau-1";

export const VB_ASSETS = {
  envelopeBackground: `${ROOT}/envelope-background.webp`,
  envelopeCover: `${ROOT}/envelope-cover.webp`,
  paperNote: `${ROOT}/papernote-background.webp`,
  castle: `${ROOT}/castle-background.webp`,
  flowerCluster: `${ROOT}/flower2-decoration.webp`,
  guestbookFlower: `${ROOT}/guestbook-flower.webp`,
  giftCard: `${ROOT}/minimalism_darkred.webp`,
  flowerSide: `${ROOT}/minimalism_darkred.webp`,
  samplePortrait: `${ROOT}/cdecf6cfe2eeb3cfd63829abde62f1066f10a364ec27d4c997c0f51012c8803e.webp`,
  sampleAlbum: [
    `${ROOT}/1cfc881768c6a5c42054d40c4239f4f56b59a159692734f3deb8e79fc55499d2.webp`,
    `${ROOT}/a054d52f9d4d1ed606a4226463f555e359dee874ba7138eab94e10a18b39ddda.webp`,
    `${ROOT}/09c78712bd94460430a8a633a8e72a0576016ea56e183d89d97c551649ee9ece.webp`,
    `${ROOT}/d7695e2fed94d3347e78455624c26164a088b3a365bce422de1ef752fdcab2c1.webp`,
    `${ROOT}/cdecf6cfe2eeb3cfd63829abde62f1066f10a364ec27d4c997c0f51012c8803e.webp`,
  ],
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