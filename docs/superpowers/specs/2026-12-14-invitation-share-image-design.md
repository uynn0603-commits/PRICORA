# Invitation share image (OG) — design

## Goal

Studio chọn **ảnh chia sẻ** riêng (khác ảnh bìa), cắt **1:1** trong modal, rồi social preview dùng ảnh đó.

## Behavior

1. Form thiệp có mục **Ảnh chia sẻ** (traditional + mẫu khác).
2. Chọn ảnh từ album → modal cắt vuông (kéo + zoom) → Lưu.
3. Browser xuất JPEG ~1200×1200, upload storage (`studios/{id}/invitations/share-*.jpg`), lưu `content.shareImageKey`.
4. `generateMetadata` / Open Graph: `shareImageKey` → fallback `coverImageId` → `photos[0]`.
5. Đổi/gỡ ảnh: xóa object cũ khi lưu thiệp (giống QR).

## Out of scope

- Tỉ lệ khác 1:1, upload file ngoài album, custom title/description OG.
