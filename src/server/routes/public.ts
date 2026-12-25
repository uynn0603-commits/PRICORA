import { Hono, type Context } from "hono";
import { PHOTO_NOTE_MAX, type Album, type PhotoEdit } from "@/lib/types";
import type { AppEnv } from "../auth";
import { newId, safeEqual } from "../crypto";
import { asSystem } from "../db";
import { str } from "../rules";
import { findStudioBySlug } from "../data";
import { albumToken, resolveGallery } from "../gallery";

export const publicRoutes = new Hono<AppEnv>();

// Clients never receive the album password; this marker only says one is set.
const PASSWORD_MARKER = "protected";

const attempts = new Map<string, { count: number; until: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 10 * 60 * 1000;

// Per-process limiter for password guesses; enough to slow down guessing on one instance.
function tooManyAttempts(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.until < now) {
    attempts.set(key, { count: 1, until: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

function accessFor(c: Context<AppEnv>) {
  return { studioId: c.get("auth")?.studioId, token: c.req.header("x-album-token") || "" };
}

publicRoutes.get("/public/:studio/:album", async (c) => {
  return asSystem(async (tx) => {
    const { state, admin, status, studio, album } = await resolveGallery(tx, c.req.param("studio"), c.req.param("album"), accessFor(c));
    if (!album) return c.json({ state, admin, studio, album: null });
    const visible: Album = admin ? album : { ...album, password: album.password ? PASSWORD_MARKER : "", customerPhone: "" };
    if (state !== "ok") {
      // Enough for the title and the blurred cover behind the password form.
      const cover = album.photos.find((photo) => photo.id === album.coverId) || album.photos[0];
      visible.photos = state === "password" && cover ? [cover] : [];
      visible.selection = null;
    }
    return c.json({ state, admin, status, studio, album: visible });
  });
});

// The client's photo picks. Re-sending replaces the previous list until the studio locks it.
publicRoutes.put("/public/:studio/:album/selection", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const ids: string[] = Array.isArray(body.photoIds) ? [...new Set(body.photoIds.map(String))] as string[] : [];
  const note = String(body.note ?? "").trim().slice(0, 2000);
  return asSystem(async (tx) => {
    const { state, admin, album } = await resolveGallery(tx, c.req.param("studio"), c.req.param("album"), accessFor(c));
    if (!album || state !== "ok") return c.json({ error: "Album không khả dụng." }, 404);
    if (admin) return c.json({ error: "Đây là chế độ xem trước của studio; chỉ khách hàng mới gửi được lựa chọn." }, 403);
    if (!album.selectionEnabled) return c.json({ error: "Album này không bật chọn ảnh." }, 422);
    if (album.selectionLocked) return c.json({ error: "Studio đã chốt danh sách ảnh, không thể thay đổi nữa." }, 423);
    const known = new Set(album.photos.map((photo) => photo.id));
    const picked = album.photos.filter((photo) => ids.includes(photo.id)).map((photo) => photo.id);
    if (ids.some((id) => !known.has(id))) return c.json({ error: "Một số ảnh không còn trong album. Vui lòng tải lại trang." }, 422);
    if (album.selectionLimit && picked.length > album.selectionLimit) {
      return c.json({ error: `Bạn chỉ được chọn tối đa ${album.selectionLimit} ảnh yêu thích.` }, 422);
    }
    // Favourites (photoIds) and retouch requests (photoNotes) are separate lists: a request
    // may be on any photo of the album. Empty requests are dropped.
    const sent = body.photoNotes && typeof body.photoNotes === "object" ? (body.photoNotes as Record<string, unknown>) : {};
    const photoNotes: Record<string, string> = {};
    for (const photo of album.photos) {
      const text = String(sent[photo.id] ?? "").trim().slice(0, PHOTO_NOTE_MAX);
      if (text) photoNotes[photo.id] = text;
    }
    if (!picked.length && !Object.keys(photoNotes).length) return c.json({ error: "Hãy chọn ít nhất một ảnh yêu thích hoặc ghi một yêu cầu sửa." }, 422);
    // A rewritten or removed request reopens the photo, so the studio's answer to it goes.
    const photoEdits = Object.fromEntries(
      Object.entries(album.selection?.photoEdits || {}).filter(([id, edit]) => photoNotes[id] && photoNotes[id] === edit.request),
    ) as Record<string, PhotoEdit>;
    const [row] = await tx<Array<{ submittedAt: Date }>>`
      insert into album_selections (album_id, studio_id, photo_ids, note, photo_notes, photo_edits, submitted_at)
      values (${album.id}, ${album.studioId}, ${picked}, ${note}, ${tx.json(photoNotes)}, ${tx.json(photoEdits as never)}, now())
      on conflict (album_id) do update
        set photo_ids = excluded.photo_ids, note = excluded.note, photo_notes = excluded.photo_notes,
          photo_edits = excluded.photo_edits, submitted_at = now()
      returning submitted_at`;
    return c.json({ selection: { photoIds: picked, note, photoNotes, photoEdits, submittedAt: row.submittedAt.toISOString() } });
  });
});

publicRoutes.post("/public/:studio/:album/unlock", async (c) => {
  const { password } = await c.req.json().catch(() => ({}));
  const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const studioSlug = c.req.param("studio");
  const albumSlug = c.req.param("album");
  if (tooManyAttempts(`${ip}:${studioSlug}/${albumSlug}`)) {
    return c.json({ error: "Bạn đã thử quá nhiều lần. Vui lòng thử lại sau ít phút." }, 429);
  }
  return asSystem(async (tx) => {
    const studio = await findStudioBySlug(tx, studioSlug);
    const [album] = studio
      ? await tx<Array<{ id: string; password: string }>>`select id, password from albums where studio_id = ${studio.id} and slug = ${albumSlug}`
      : [];
    if (!album?.password || !safeEqual(String(password ?? "").trim(), album.password)) {
      return c.json({ error: "Mật khẩu không đúng. Vui lòng thử lại." }, 401);
    }
    return c.json({ token: albumToken(album) });
  });
});

const DEMO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEMO_PHONE = /^\+?[0-9][0-9\s.-]{7,18}$/;
const demoPosts = new Map<string, { count: number; until: number }>();

function tooManyDemos(key: string): boolean {
  const now = Date.now();
  const entry = demoPosts.get(key);
  if (!entry || entry.until < now) {
    demoPosts.set(key, { count: 1, until: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > 5;
}

publicRoutes.post("/public/demo-requests", async (c) => {
  const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (tooManyDemos(ip)) return c.json({ error: "Bạn vừa gửi vài yêu cầu. Vui lòng thử lại sau ít phút." }, 429);
  const body = await c.req.json().catch(() => ({}));
  const studioName = str(body.studioName, 80);
  const contactName = str(body.contactName, 80);
  const phone = str(body.phone, 20);
  const email = str(body.email, 120).toLowerCase();
  const preferredTime = str(body.preferredTime, 120);
  const note = str(body.note, 500);
  const errors: Record<string, string> = {};
  if (studioName.length < 2) errors.studioName = "Nhập tên studio.";
  if (contactName.length < 2) errors.contactName = "Nhập người liên hệ.";
  if (!DEMO_PHONE.test(phone)) errors.phone = "Số điện thoại chưa đúng.";
  if (!DEMO_EMAIL.test(email)) errors.email = "Email chưa đúng.";
  if (preferredTime.length < 2) errors.preferredTime = "Cho biết thời gian mong muốn.";
  if (Object.keys(errors).length) return c.json({ error: "Vui lòng kiểm tra lại thông tin.", errors }, 422);
  const id = newId("demo");
  await asSystem((tx) => tx`
    insert into demo_requests (id, studio_name, contact_name, phone, email, preferred_time, note)
    values (${id}, ${studioName}, ${contactName}, ${phone}, ${email}, ${preferredTime}, ${note})`);
  return c.json({ id }, 201);
});

// Links from before studios existed were /gallery/:slug.
publicRoutes.get("/public-legacy/:slug", async (c) => {
  const [row] = await asSystem((tx) => tx<Array<{ studioSlug: string; albumSlug: string }>>`
    select s.slug as studio_slug, a.slug as album_slug from albums a join studios s on s.id = a.studio_id
    where a.slug = ${c.req.param("slug")} order by a.created_at limit 1`);
  if (!row) return c.json({ error: "Không tìm thấy album." }, 404);
  return c.json({ path: `/s/${row.studioSlug}/${row.albumSlug}` });
});
