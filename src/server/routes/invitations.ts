import { Hono } from "hono";
import { invitationTemplateId } from "@/lib/invitation-catalog";
import { contentPhotoIds, fieldErrors, firstError, isStoredMusic, normalizeContent, TRADITIONAL_TEMPLATE_ID, type InvitationContent } from "@/lib/invitation-content";
import { applyFillToContent, diffFill, fillColumns, fillFromInvitation, type InvitationFillValues } from "@/lib/invitation-fill";
import { getPlanById } from "@/lib/plans";
import { WISH_MESSAGE_MAX, WISH_NAME_MAX, type InvitationStatus, type InvitationWish } from "@/lib/types";
import { requireActivePlan, requireStudio, studioOf, type AppEnv } from "../auth";
import { newId } from "../crypto";
import { asStudio, asSystem, postgresUserError, type Tx } from "../db";
import { listPlatformMusic } from "../platform-music";
import { hasStudioMusicTable, listStudioMusic, saveStudioMusic } from "../studio-music";
import { studioUsage } from "../data";
import { listInvitationTemplates, templateSelectable } from "../invitation-templates";
import { resolveFillInvitation, resolveInvitation, toInvitation, type InvitationRow } from "../invitations";
import { DATE_RE, slugify, str } from "../rules";
import { deleteObjects, isImageObject, isValidKey, objectSize, presignUpload } from "../storage";

export const invitationRoutes = new Hono<AppEnv>();

invitationRoutes.use("/invitations", requireStudio);
invitationRoutes.use("/invitations/*", requireStudio);
invitationRoutes.use("/invitations", async (c, next) => (c.req.method === "GET" ? next() : requireActivePlan(c, next)));
invitationRoutes.use("/invitations/*", async (c, next) => (c.req.method === "GET" ? next() : requireActivePlan(c, next)));

const STATUSES = new Set<InvitationStatus>(["published", "draft"]);
const MAX_PHOTOS = 16;
const HTTPS = /^https:\/\/\S+$/;

interface InvitationInput {
  album_id: string | null;
  status: InvitationStatus;
  template_id: string;
  groom_name: string;
  bride_name: string;
  groom_parents: string;
  bride_parents: string;
  wedding_date: string | null;
  wedding_time: string;
  venue: string;
  address: string;
  map_url: string;
  message: string;
  thank_you: string;
  music_url: string;
  photo_ids: string[];
  content: InvitationContent | null;
}

// Validates the form and checks the album and photos belong to this studio.
async function readInput(tx: Tx, studioId: string, body: Record<string, unknown>): Promise<InvitationInput | string> {
  const groom = str(body.groomName, 80);
  const bride = str(body.brideName, 80);
  if (!groom || !bride) return "Vui lòng nhập tên chú rể và cô dâu.";
  const status = String(body.status || "published");
  if (!STATUSES.has(status as InvitationStatus)) return "Trạng thái thiệp không hợp lệ.";
  const date = str(body.weddingDate, 10);
  if (date && !DATE_RE.test(date)) return "Ngày cưới không hợp lệ.";
  const mapUrl = str(body.mapUrl, 2000);
  const musicUrl = str(body.musicUrl, 500);
  if (mapUrl && !HTTPS.test(mapUrl)) return "Liên kết bản đồ phải bắt đầu bằng https://.";
  if (musicUrl && !HTTPS.test(musicUrl) && !isStoredMusic(musicUrl)) return "Nhạc nền không hợp lệ. Hãy tải file MP3 hoặc chọn bài gợi ý.";
  const albumId = str(body.albumId, 80);
  const templateId = invitationTemplateId(str(body.templateId, 40));
  const traditional = templateId === TRADITIONAL_TEMPLATE_ID;
  const sentContent = body.content && typeof body.content === "object" && !Array.isArray(body.content);
  const content = sentContent || traditional ? normalizeContent(body.content, true) : null;
  let photoIds = [...new Set(Array.isArray(body.photoIds) ? body.photoIds.map((id) => str(id, 80)).filter(Boolean) : [])].slice(0, traditional ? 24 : MAX_PHOTOS);
  let groomParents = str(body.groomParents, 160);
  let brideParents = str(body.brideParents, 160);
  let weddingTime = str(body.weddingTime, 40);
  let venue = str(body.venue, 160);
  let address = str(body.address, 240);
  let message = str(body.message, 1000);
  let thankYou = str(body.thankYou, 500);
  let resolvedMap = mapUrl;
  if (content && traditional) {
    const known = new Set<string>();
    if (albumId) {
      const rows = await tx<Array<{ id: string }>>`select id from photos where studio_id = ${studioId} and album_id = ${albumId}`;
      rows.forEach((row) => known.add(row.id));
    }
    const problem = firstError(
      fieldErrors(
        {
          albumId,
          status: status as InvitationStatus,
          templateId,
          groomName: groom,
          brideName: bride,
          groomParents,
          brideParents,
          weddingDate: date,
          weddingTime,
          venue,
          address,
          mapUrl,
          message,
          thankYou,
          musicUrl,
          photoIds,
          content,
        },
        albumId ? known : null,
      ),
    );
    if (problem) return problem;
    const giftProblem = giftKeysError(studioId, content);
    if (giftProblem) return giftProblem;
    photoIds = contentPhotoIds(content);
    groomParents = [content.groomFamily.fatherName, content.groomFamily.motherName].filter(Boolean).join(" · ").slice(0, 160);
    brideParents = [content.brideFamily.fatherName, content.brideFamily.motherName].filter(Boolean).join(" · ").slice(0, 160);
    const event = content.events.find((item) => item.venueName || item.venueAddress || item.mapUrl);
    const place = content.places.find((item) => item.mapUrl);
    weddingTime = event?.startTime || "";
    venue = event?.venueName || place?.name || "";
    address = event?.venueAddress || place?.address || "";
    resolvedMap = event?.mapUrl || place?.mapUrl || "";
    message = (content.invitationMessage || content.introduction).slice(0, 1000);
    thankYou = content.closingMessage.slice(0, 500);
  } else if (content) {
    const giftProblem = giftKeysError(studioId, content);
    if (giftProblem) return giftProblem;
  }
  if (albumId) {
    const [album] = await tx`select 1 from albums where id = ${albumId} and studio_id = ${studioId}`;
    if (!album) return "Album không còn tồn tại.";
    if (!traditional && photoIds.length) {
      const rows = await tx<Array<{ id: string }>>`select id from photos where studio_id = ${studioId} and album_id = ${albumId} and id = any(${photoIds})`;
      if (rows.length !== photoIds.length) return "Một số ảnh không còn trong album. Vui lòng chọn lại.";
    }
  } else if (photoIds.length) {
    return "Hãy chọn album trước khi chọn ảnh.";
  }
  return {
    album_id: albumId || null,
    status: status as InvitationStatus,
    template_id: templateId,
    groom_name: groom,
    bride_name: bride,
    groom_parents: groomParents,
    bride_parents: brideParents,
    wedding_date: date || null,
    wedding_time: weddingTime,
    venue,
    address,
    map_url: resolvedMap,
    message,
    thank_you: thankYou,
    music_url: musicUrl,
    photo_ids: photoIds,
    content,
  };
}

function stored(tx: Tx, input: InvitationInput, extra: Record<string, unknown> = {}) {
  const { content, ...rest } = input;
  return { ...extra, ...rest, ...(content ? { content: tx.json(content) } : {}) };
}

async function invitationColumns(tx: Tx): Promise<Set<string>> {
  const rows = await tx<Array<{ columnName: string }>>`
    select column_name from information_schema.columns
    where table_schema = current_schema() and table_name = 'invitations'`;
  return new Set(rows.map((row) => row.columnName));
}

function pickColumns(payload: Record<string, unknown>, columns: Set<string>) {
  return Object.fromEntries(Object.entries(payload).filter(([key]) => columns.has(key)));
}

function writeError(error: unknown) {
  const mapped = postgresUserError(error);
  const hint = error instanceof Error ? error.message.slice(0, 240) : "";
  return { error: mapped || "Máy chủ gặp lỗi. Vui lòng thử lại.", ...(hint ? { hint } : {}) };
}

async function insertInvitation(tx: Tx, input: InvitationInput, extra: Record<string, unknown>): Promise<InvitationRow[]> {
  const payload = pickColumns(stored(tx, input, extra), await invitationColumns(tx));
  return tx<InvitationRow[]>`insert into invitations ${tx(payload)} returning *`;
}

async function updateInvitation(tx: Tx, id: string, input: InvitationInput): Promise<InvitationRow[]> {
  const columns = await invitationColumns(tx);
  const payload = pickColumns(stored(tx, input), columns);
  if (columns.has("fill_seen_at")) {
    return tx<InvitationRow[]>`
      update invitations set ${tx(payload)}, fill_seen_at = now(), updated_at = now()
      where id = ${id}
      returning *`;
  }
  return tx<InvitationRow[]>`
    update invitations set ${tx(payload)}, updated_at = now()
    where id = ${id}
    returning *`;
}

async function uniqueSlug(tx: Tx, studioId: string, base: string): Promise<string> {
  const root = slugify(base) || "thiep";
  const rows = await tx<Array<{ slug: string }>>`select slug from invitations where studio_id = ${studioId} and (slug = ${root} or slug like ${`${root}-%`})`;
  const taken = new Set(rows.map((row) => row.slug));
  let candidate = root;
  for (let count = 2; taken.has(candidate); count += 1) candidate = `${root}-${count}`;
  return candidate;
}

invitationRoutes.get("/invitation-templates", requireStudio, async (c) => {
  const templates = await asSystem((tx) => listInvitationTemplates(tx, true));
  return c.json({ templates });
});

invitationRoutes.get("/invitations", async (c) => {
  const { studioId } = studioOf(c);
  try {
    const rows = await asStudio(studioId, (tx) => tx<InvitationRow[]>`select * from invitations where studio_id = ${studioId} order by created_at desc`);
    const invitations = [];
    for (const row of rows) {
      try {
        invitations.push(toInvitation(row));
      } catch (error) {
        console.error("toInvitation", row.id, error);
      }
    }
    return c.json({ invitations });
  } catch (error) {
    console.error(error);
    return c.json(writeError(error), 500);
  }
});

invitationRoutes.post("/invitations", async (c) => {
  const { studioId, planId } = studioOf(c);
  const body = await c.req.json().catch(() => ({}));
  try {
    return await asStudio(studioId, async (tx) => {
      const input = await readInput(tx, studioId, body);
      if (typeof input === "string") return c.json({ error: input }, 422);
      const plan = getPlanById(planId);
      if (plan.invitations != null) {
        const [count] = await tx<Array<{ total: number }>>`select count(*)::int as total from invitations where studio_id = ${studioId}`;
        if (count.total >= plan.invitations) {
          return c.json({ error: `Gói ${plan.name} cho phép tối đa ${plan.invitations} thiệp. Nâng cấp gói để tạo thêm.` }, 422);
        }
      }
      const blocked = await templateSelectable(tx, input.template_id);
      if (blocked) return c.json({ error: blocked }, 422);
      const id = newId("inv");
      const slug = await uniqueSlug(tx, studioId, `${input.groom_name}-${input.bride_name}`);
      const [row] = await insertInvitation(tx, input, { id, studio_id: studioId, slug });
      if (!row) return c.json({ error: "Không tạo được thiệp. Vui lòng thử lại." }, 500);
      return c.json({ invitation: toInvitation(row) }, 201);
    });
  } catch (error) {
    console.error(error);
    return c.json(writeError(error), 500);
  }
});

invitationRoutes.put("/invitations/:id", async (c) => {
  const { studioId } = studioOf(c);
  const body = await c.req.json().catch(() => ({}));
  try {
    return await asStudio(studioId, async (tx) => {
      const [existing] = await tx<InvitationRow[]>`select * from invitations where id = ${c.req.param("id")} and studio_id = ${studioId}`;
      if (!existing) return c.json({ error: "Không tìm thấy thiệp." }, 404);
      const input = await readInput(tx, studioId, body);
      if (typeof input === "string") return c.json({ error: input }, 422);
      const blocked = await templateSelectable(tx, input.template_id, existing.templateId);
      if (blocked) return c.json({ error: blocked }, 422);
      const [row] = await updateInvitation(tx, existing.id, input);
      if (!row) return c.json({ error: "Không lưu được thiệp. Vui lòng thử lại." }, 500);
      if (input.content) {
        const previous = normalizeContent(existing.content);
        await deleteObjects([...replacedGiftKeys(previous, input.content), ...replacedShareKeys(previous, input.content)]);
      }
      if (existing.musicUrl !== input.music_url && isStudioMusicKey(studioId, existing.musicUrl)) {
        const listed = (await hasStudioMusicTable(tx))
          ? await tx`select 1 from studio_music where storage_key = ${existing.musicUrl}`
          : [];
        if (!listed.length) await deleteObjects([existing.musicUrl]);
      }
      return c.json({ invitation: toInvitation(row) });
    });
  } catch (error) {
    console.error(error);
    return c.json(writeError(error), 500);
  }
});

invitationRoutes.delete("/invitations/:id", async (c) => {
  const { studioId } = studioOf(c);
  const removed = await asStudio(
    studioId,
    (tx) => tx`delete from invitations where id = ${c.req.param("id")} and studio_id = ${studioId} returning id`,
  );
  if (!removed.length) return c.json({ error: "Không tìm thấy thiệp." }, 404);
  return c.json({ ok: true });
});

const FILL_POSTS_PER_WINDOW = 8;
const FILL_WINDOW_MS = 10 * 60 * 1000;
const fillPosts = new Map<string, { count: number; until: number }>();

function tooManyFills(key: string): boolean {
  const now = Date.now();
  const entry = fillPosts.get(key);
  if (!entry || entry.until < now) {
    fillPosts.set(key, { count: 1, until: now + FILL_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > FILL_POSTS_PER_WINDOW;
}

function readGiftMode(value: unknown): InvitationFillValues["groomGiftMode"] {
  return value === "off" || value === "vietqr" || value === "image" ? value : "";
}

function fillClock(value: unknown): string {
  const raw = str(value, 8);
  const match = /^(\d{1,2}):(\d{2})$/.exec(raw);
  if (!match) return raw;
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

function readFill(body: Record<string, unknown>): InvitationFillValues | string {
  const values: InvitationFillValues = {
    groomName: str(body.groomName, 80),
    brideName: str(body.brideName, 80),
    groomFather: str(body.groomFather, 80),
    groomMother: str(body.groomMother, 80),
    brideFather: str(body.brideFather, 80),
    brideMother: str(body.brideMother, 80),
    groomCeremonyDate: str(body.groomCeremonyDate, 10),
    groomCeremonyTime: fillClock(body.groomCeremonyTime),
    groomPartyDate: str(body.groomPartyDate, 10),
    groomPartyTime: fillClock(body.groomPartyTime),
    groomVenue: str(body.groomVenue, 160),
    groomAddress: str(body.groomAddress, 240),
    groomMapUrl: str(body.groomMapUrl, 2000),
    brideCeremonyDate: str(body.brideCeremonyDate, 10),
    brideCeremonyTime: fillClock(body.brideCeremonyTime),
    bridePartyDate: str(body.bridePartyDate, 10),
    bridePartyTime: fillClock(body.bridePartyTime),
    brideVenue: str(body.brideVenue, 160),
    brideAddress: str(body.brideAddress, 240),
    brideMapUrl: str(body.brideMapUrl, 2000),
    groomGiftMode: readGiftMode(body.groomGiftMode),
    groomBankId: str(body.groomBankId, 20),
    groomBankAccount: str(body.groomBankAccount, 30).replace(/\s+/g, ""),
    groomBankHolder: str(body.groomBankHolder, 80).toUpperCase(),
    groomBankQrKey: str(body.groomBankQrKey, 200),
    brideGiftMode: readGiftMode(body.brideGiftMode),
    brideBankId: str(body.brideBankId, 20),
    brideBankAccount: str(body.brideBankAccount, 30).replace(/\s+/g, ""),
    brideBankHolder: str(body.brideBankHolder, 80).toUpperCase(),
    brideBankQrKey: str(body.brideBankQrKey, 200),
  };
  if (!values.groomName || !values.brideName) return "Vui lòng nhập tên chú rể và cô dâu.";
  const dates = [values.groomCeremonyDate, values.groomPartyDate, values.brideCeremonyDate, values.bridePartyDate];
  if (dates.some((value) => value && !DATE_RE.test(value))) return "Ngày không hợp lệ.";
  if ([values.groomMapUrl, values.brideMapUrl].some((value) => value && !HTTPS.test(value))) return "Liên kết bản đồ phải bắt đầu bằng https://.";
  return values;
}

const MAX_GIFT_QR_BYTES = 8 * 1024 * 1024;
const GIFT_IMAGE_EXT = new Set(["jpg", "jpeg", "png", "webp"]);
const GIFT_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function giftQrExt(name: string, type: string): string | null {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  if (!GIFT_IMAGE_EXT.has(ext) || (type && !GIFT_IMAGE_TYPES.has(type))) return null;
  return ext === "jpeg" ? "jpg" : ext;
}

function isStudioGiftKey(studioId: string, key: string): boolean {
  return isValidKey(key) && key.startsWith(`studios/${studioId}/invitations/`);
}

function isStudioMusicKey(studioId: string, key: string): boolean {
  return isStoredMusic(key) && key.startsWith(`studios/${studioId}/`);
}

const MAX_MUSIC_BYTES = 15 * 1024 * 1024;

function parseMusicFile(body: Record<string, unknown>): { size: number } | string {
  const name = String(body.name || "").toLowerCase();
  const type = String(body.type || "");
  const size = Number(body.size) || 0;
  if (!name.endsWith(".mp3") || (type && !type.startsWith("audio/") && type !== "application/octet-stream")) return "Chỉ chấp nhận file MP3.";
  if (size <= 0) return "File nhạc không hợp lệ.";
  if (size > MAX_MUSIC_BYTES) return "File nhạc vượt quá 15 MB.";
  return { size };
}

invitationRoutes.post("/invitations/music", async (c) => {
  const { studioId, planId } = studioOf(c);
  const parsed = parseMusicFile(await c.req.json().catch(() => ({})));
  if (typeof parsed === "string") return c.json({ error: parsed }, 422);
  const usage = await asSystem((tx) => studioUsage(tx, studioId));
  const plan = getPlanById(planId);
  if (usage.storage + parsed.size > plan.storage) return c.json({ error: `Vượt dung lượng gói ${plan.name}` }, 422);
  const key = `studios/${studioId}/invitations/music-${newId("m")}.mp3`;
  return c.json({ key, uploadUrl: await presignUpload(key) });
});

invitationRoutes.get("/invitations/music-library", async (c) => {
  const { studioId } = studioOf(c);
  const tracks = await asSystem((tx) => listPlatformMusic(tx, true));
  const studioTracks = await asStudio(studioId, (tx) => listStudioMusic(tx));
  return c.json({ tracks, studioTracks });
});

invitationRoutes.post("/invitations/studio-music", async (c) => {
  const { studioId } = studioOf(c);
  const body = await c.req.json().catch(() => ({}));
  const key = str(body.key, 200);
  const title = str(body.title, 80);
  if (!title) return c.json({ error: "Vui lòng nhập tên bài hát." }, 422);
  if (!key.startsWith(`studios/${studioId}/invitations/music-`) || !isStoredMusic(key)) return c.json({ error: "File nhạc không hợp lệ." }, 422);
  const size = await objectSize(key);
  if (!size) return c.json({ error: "Chưa nhận được file nhạc. Hãy tải lại." }, 422);
  const track = await asStudio(studioId, (tx) => saveStudioMusic(tx, studioId, { title, key }));
  if (!track) return c.json({ error: "Cơ sở dữ liệu chưa cập nhật. Chạy npm run db:migrate rồi thử lại." }, 500);
  return c.json({ track }, 201);
});

function giftKeysError(studioId: string, content: InvitationContent): string | null {
  for (const key of [content.groomFamily.bankQrKey, content.brideFamily.bankQrKey]) {
    if (key && !isStudioGiftKey(studioId, key)) return "Ảnh QR không hợp lệ.";
  }
  if (content.shareImageKey && !isStudioShareKey(studioId, content.shareImageKey)) return "Ảnh chia sẻ không hợp lệ.";
  return null;
}

function replacedGiftKeys(previous: InvitationContent, next: InvitationContent): string[] {
  const keys: string[] = [];
  if (previous.groomFamily.bankQrKey && previous.groomFamily.bankQrKey !== next.groomFamily.bankQrKey) keys.push(previous.groomFamily.bankQrKey);
  if (previous.brideFamily.bankQrKey && previous.brideFamily.bankQrKey !== next.brideFamily.bankQrKey) keys.push(previous.brideFamily.bankQrKey);
  return keys;
}

function isStudioShareKey(studioId: string, key: string): boolean {
  return isValidKey(key) && key.startsWith(`studios/${studioId}/invitations/share-`);
}

function replacedShareKeys(previous: InvitationContent, next: InvitationContent): string[] {
  if (previous.shareImageKey && previous.shareImageKey !== next.shareImageKey) return [previous.shareImageKey];
  return [];
}

const MAX_SHARE_IMAGE_BYTES = 8 * 1024 * 1024;

function parseShareImageFile(body: Record<string, unknown>): { size: number } | string {
  const name = String(body.name || "").toLowerCase();
  const type = String(body.type || "");
  const size = Number(body.size) || 0;
  if (!name.endsWith(".jpg") && !name.endsWith(".jpeg") && type !== "image/jpeg") return "Ảnh chia sẻ phải là JPEG.";
  if (size <= 0) return "Ảnh chia sẻ không hợp lệ.";
  if (size > MAX_SHARE_IMAGE_BYTES) return "Ảnh chia sẻ vượt quá 8 MB.";
  return { size };
}

invitationRoutes.post("/invitations/share-image", async (c) => {
  const { studioId, planId } = studioOf(c);
  const parsed = parseShareImageFile(await c.req.json().catch(() => ({})));
  if (typeof parsed === "string") return c.json({ error: parsed }, 422);
  const usage = await asSystem((tx) => studioUsage(tx, studioId));
  const plan = getPlanById(planId);
  if (usage.storage + parsed.size > plan.storage) return c.json({ error: `Vượt dung lượng gói ${plan.name}` }, 422);
  const key = `studios/${studioId}/invitations/share-${newId("og")}.jpg`;
  return c.json({ key, uploadUrl: await presignUpload(key) });
});

function parseGiftQrFile(body: Record<string, unknown>): { ext: string; size: number } | string {
  const ext = giftQrExt(String(body.name || ""), String(body.type || ""));
  const size = Number(body.size) || 0;
  if (!ext || size <= 0) return "Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP.";
  if (size > MAX_GIFT_QR_BYTES) return "Ảnh QR vượt quá 8 MB.";
  return { ext, size };
}

invitationRoutes.post("/invitations/gift-qr", async (c) => {
  const { studioId, planId } = studioOf(c);
  const parsed = parseGiftQrFile(await c.req.json().catch(() => ({})));
  if (typeof parsed === "string") return c.json({ error: parsed }, 422);
  const usage = await asSystem((tx) => studioUsage(tx, studioId));
  const plan = getPlanById(planId);
  if (usage.storage + parsed.size > plan.storage) return c.json({ error: `Vượt dung lượng gói ${plan.name}` }, 422);
  const key = `studios/${studioId}/invitations/gift-${newId("qr")}.${parsed.ext}`;
  return c.json({ key, uploadUrl: await presignUpload(key) });
});

function fillPayload(studioName: string, invitation: ReturnType<typeof toInvitation>, closed: boolean) {
  return { studioName, closed, form: fillFromInvitation(invitation) };
}

invitationRoutes.get("/public/invitation-fill/:token", async (c) => {
  const found = await asSystem((tx) => resolveFillInvitation(tx, c.req.param("token")));
  if (!found) return c.json({ error: "Không tìm thấy form điền thiệp." }, 404);
  return c.json(fillPayload(found.studioName, found.invitation, !found.studioActive));
});

invitationRoutes.post("/public/invitation-fill/:token/gift-qr", async (c) => {
  const parsed = parseGiftQrFile(await c.req.json().catch(() => ({})));
  if (typeof parsed === "string") return c.json({ error: parsed }, 422);
  const found = await asSystem((tx) => resolveFillInvitation(tx, c.req.param("token")));
  if (!found) return c.json({ error: "Không tìm thấy form điền thiệp." }, 404);
  if (!found.studioActive) return c.json({ error: "Studio đang tạm ngưng, form điền đã đóng." }, 409);
  const usage = await asSystem((tx) => studioUsage(tx, found.invitation.studioId));
  const plan = getPlanById(found.planId);
  if (usage.storage + parsed.size > plan.storage) return c.json({ error: `Vượt dung lượng gói ${plan.name}` }, 422);
  const key = `studios/${found.invitation.studioId}/invitations/gift-${newId("qr")}.${parsed.ext}`;
  return c.json({ key, uploadUrl: await presignUpload(key) });
});

invitationRoutes.put("/public/invitation-fill/:token", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const values = readFill(body);
  if (typeof values === "string") return c.json({ error: values }, 422);
  const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (tooManyFills(`${ip}:${c.req.param("token")}`)) {
    return c.json({ error: "Bạn đã gửi khá nhiều lần. Vui lòng thử lại sau ít phút." }, 429);
  }
  return asSystem(async (tx) => {
    const found = await resolveFillInvitation(tx, c.req.param("token"));
    if (!found) return c.json({ error: "Không tìm thấy form điền thiệp." }, 404);
    if (!found.studioActive) return c.json({ error: "Studio đang tạm ngưng, form điền đã đóng." }, 409);
    const giftProblem = giftKeysError(found.invitation.studioId, {
      ...found.invitation.content,
      groomFamily: { ...found.invitation.content.groomFamily, bankQrKey: values.groomBankQrKey },
      brideFamily: { ...found.invitation.content.brideFamily, bankQrKey: values.brideBankQrKey },
    });
    if (giftProblem) return c.json({ error: giftProblem }, 422);
    const before = fillFromInvitation(found.invitation);
    for (const key of [values.groomBankQrKey, values.brideBankQrKey]) {
      if (!key || key === before.groomBankQrKey || key === before.brideBankQrKey) continue;
      if (!(await isImageObject(key))) return c.json({ error: "Tệp QR không phải ảnh hợp lệ." }, 422);
    }
    const fields = diffFill(before, values);
    if (!fields.length) return c.json({ ...fillPayload(found.studioName, found.invitation, false), unchanged: true });
    const content = applyFillToContent(found.invitation.content, values);
    const changes = [{ at: new Date().toISOString(), fields }, ...found.invitation.fillChanges].slice(0, 20);
    const [row] = await tx<InvitationRow[]>`
      update invitations set
        ${tx(fillColumns(values, content))},
        content = ${tx.json(content)},
        fill_changes = ${tx.json(changes)},
        customer_updated_at = now(),
        updated_at = now()
      where id = ${found.invitation.id}
      returning *`;
    await deleteObjects(replacedGiftKeys(found.invitation.content, content));
    return c.json(fillPayload(found.studioName, toInvitation(row), false));
  });
});

invitationRoutes.get("/public/:studio/invitations/:slug", async (c) => {
  const found = await asSystem((tx) => resolveInvitation(tx, c.req.param("studio"), c.req.param("slug")));
  if (!found) return c.json({ invitation: null }, 404);
  return c.json(found);
});

const WISH_LIST_LIMIT = 100;
const WISH_POSTS_PER_WINDOW = 5;
const WISH_WINDOW_MS = 10 * 60 * 1000;
const wishPosts = new Map<string, { count: number; until: number }>();

// Per-process limiter; enough to stop one guest from flooding a guestbook.
function tooManyWishes(key: string): boolean {
  const now = Date.now();
  const entry = wishPosts.get(key);
  if (!entry || entry.until < now) {
    wishPosts.set(key, { count: 1, until: now + WISH_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > WISH_POSTS_PER_WINDOW;
}

async function publishedInvitation(tx: Tx, id: string) {
  const [row] = await tx<Array<{ id: string; studioId: string }>>`
    select i.id, i.studio_id from invitations i
    join studios s on s.id = i.studio_id
    where i.id = ${id} and i.status = 'published' and s.status = 'active'`;
  return row || null;
}

function toWish(row: { id: string; name: string; message: string; createdAt: Date }): InvitationWish {
  return { id: row.id, name: row.name, message: row.message, createdAt: row.createdAt.toISOString() };
}

invitationRoutes.get("/public/invitation-wishes/:id", async (c) => {
  return asSystem(async (tx) => {
    const invitation = await publishedInvitation(tx, c.req.param("id"));
    if (!invitation) return c.json({ error: "Không tìm thấy thiệp." }, 404);
    const rows = await tx<Array<{ id: string; name: string; message: string; createdAt: Date }>>`
      select id, name, message, created_at from invitation_wishes
      where invitation_id = ${invitation.id}
      order by created_at desc
      limit ${WISH_LIST_LIMIT}`;
    return c.json({ wishes: rows.map(toWish) });
  });
});

invitationRoutes.post("/public/invitation-wishes/:id", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const name = str(body.name, WISH_NAME_MAX);
  const message = str(body.message, WISH_MESSAGE_MAX);
  if (!name || !message) return c.json({ error: "Vui lòng nhập tên và lời chúc." }, 422);
  const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (tooManyWishes(`${ip}:${c.req.param("id")}`)) {
    return c.json({ error: "Bạn đã gửi khá nhiều lời chúc. Vui lòng thử lại sau ít phút." }, 429);
  }
  return asSystem(async (tx) => {
    const invitation = await publishedInvitation(tx, c.req.param("id"));
    if (!invitation) return c.json({ error: "Không tìm thấy thiệp." }, 404);
    const [row] = await tx<Array<{ id: string; name: string; message: string; createdAt: Date }>>`
      insert into invitation_wishes (id, invitation_id, studio_id, name, message)
      values (${newId("wsh")}, ${invitation.id}, ${invitation.studioId}, ${name}, ${message})
      returning id, name, message, created_at`;
    return c.json({ wish: toWish(row) }, 201);
  });
});
