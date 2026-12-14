# Invitation share image Implementation Plan

> **For agentic workers:** Implement task-by-task. Steps use checkbox syntax.

**Goal:** Cho studio cắt ảnh 1:1 làm `og:image` khi share thiệp.

**Architecture:** `shareImageKey` trong `InvitationContent`; upload presign giống gift-QR; crop modal client-side; metadata đọc key đó.

**Tech Stack:** Next.js, Hono, canvas crop (không thêm dependency), R2/local storage.

## Global Constraints

- Tỉ lệ cắt cố định 1:1; JPEG xuất tối đa cạnh 1200px.
- Không seed/migrate schema mới (JSONB content).
- Không commit trừ khi user yêu cầu.

---

### Task 1: Content + media helpers

- [ ] Thêm `shareImageKey` vào `InvitationContent`, `emptyContent`, `normalizeContent`, `isBlankContent`
- [ ] Helper `shareImageSrc(key)` (reuse pattern `giftQrSrc`)
- [ ] `cropSquareJpeg(bitmap/url, region, edge)` trong `media.ts`

### Task 2: API upload + cleanup

- [ ] `POST /invitations/share-image` (presign, giới hạn dung lượng)
- [ ] Validate key thuộc studio; `replacedShareKeys` + `deleteObjects` khi PUT thiệp
- [ ] `uploadShareImage` trong `store.ts`

### Task 3: Crop modal + form UI

- [ ] `ShareImageField` + `SquareCropModal` (pick ảnh album → crop → upload)
- [ ] Gắn vào `TraditionalForm` và form thiệp non-traditional

### Task 4: OG metadata

- [ ] `generateMetadata` ưu tiên `shareImageKey` (absolute URL)

### Task 5: Verify

- [ ] Typecheck; smoke local chọn/cắt/lưu và xem meta
