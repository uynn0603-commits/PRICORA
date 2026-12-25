import type { PlatformMusicTrack } from "@/lib/types";
import { newId } from "./crypto";
import type { Tx } from "./db";

interface StudioMusicRow {
  id: string;
  title: string;
  storageKey: string;
  createdAt: Date;
}

function toTrack(row: StudioMusicRow): PlatformMusicTrack {
  return {
    id: row.id,
    title: row.title,
    artist: "",
    storageKey: row.storageKey,
    enabled: true,
    sortOrder: 0,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt || ""),
  };
}

export async function hasStudioMusicTable(tx: Tx): Promise<boolean> {
  const [row] = await tx`select 1 from information_schema.tables where table_schema = current_schema() and table_name = 'studio_music'`;
  return Boolean(row);
}

export async function listStudioMusic(tx: Tx): Promise<PlatformMusicTrack[]> {
  if (!(await hasStudioMusicTable(tx))) return [];
  const rows = await tx<StudioMusicRow[]>`select id, title, storage_key, created_at from studio_music order by created_at desc`;
  return rows.map(toTrack);
}

export async function saveStudioMusic(tx: Tx, studioId: string, input: { title: string; key: string }): Promise<PlatformMusicTrack | null> {
  if (!(await hasStudioMusicTable(tx))) return null;
  const [existing] = await tx<StudioMusicRow[]>`select id, title, storage_key, created_at from studio_music where storage_key = ${input.key}`;
  if (existing) return toTrack(existing);
  const [row] = await tx<StudioMusicRow[]>`
    insert into studio_music (id, studio_id, title, storage_key)
    values (${newId("stm")}, ${studioId}, ${input.title}, ${input.key})
    returning id, title, storage_key, created_at`;
  return row ? toTrack(row) : null;
}
