import type { PlatformMusicTrack } from "@/lib/types";
import { newId } from "./crypto";
import type { Tx } from "./db";

export const MAX_MUSIC_BYTES = 15 * 1024 * 1024;

export function parseMp3Upload(body: Record<string, unknown>): { size: number } | string {
  const name = String(body.name || "").toLowerCase();
  const type = String(body.type || "");
  const size = Number(body.size) || 0;
  if (!name.endsWith(".mp3") || (type && !type.startsWith("audio/") && type !== "application/octet-stream")) return "Chỉ chấp nhận file MP3.";
  if (size <= 0) return "File nhạc không hợp lệ.";
  if (size > MAX_MUSIC_BYTES) return "File nhạc vượt quá 15 MB.";
  return { size };
}

interface MusicRow {
  id: string;
  title: string;
  artist: string;
  storageKey: string;
  enabled: boolean;
  sortOrder: number;
  createdAt: Date;
}

export function toMusicTrack(row: MusicRow): PlatformMusicTrack {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    storageKey: row.storageKey,
    enabled: row.enabled,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt || ""),
  };
}

export async function hasPlatformMusicTable(tx: Tx): Promise<boolean> {
  const [row] = await tx`select 1 from information_schema.tables where table_schema = current_schema() and table_name = 'platform_music'`;
  return Boolean(row);
}

export async function listPlatformMusic(tx: Tx, enabledOnly = false): Promise<PlatformMusicTrack[]> {
  if (!(await hasPlatformMusicTable(tx))) return [];
  const rows = enabledOnly
    ? await tx<MusicRow[]>`select id, title, artist, storage_key, enabled, sort_order, created_at from platform_music where enabled = true order by sort_order, created_at`
    : await tx<MusicRow[]>`select id, title, artist, storage_key, enabled, sort_order, created_at from platform_music order by sort_order, created_at`;
  return rows.map(toMusicTrack);
}

export async function getPlatformMusic(tx: Tx, id: string): Promise<PlatformMusicTrack | null> {
  if (!(await hasPlatformMusicTable(tx))) return null;
  const [row] = await tx<MusicRow[]>`select id, title, artist, storage_key, enabled, sort_order, created_at from platform_music where id = ${id}`;
  return row ? toMusicTrack(row) : null;
}

export function newMusicKey(): { id: string; key: string } {
  const id = newId("trk");
  return { id, key: `platform/music/${id}.mp3` };
}
