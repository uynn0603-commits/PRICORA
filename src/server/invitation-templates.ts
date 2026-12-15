import { codeTemplateCards, isInvitationTemplateId, type InvitationTemplateCard } from "@/lib/invitation-catalog";
import type { Tx } from "./db";
import { publicUrl } from "./storage";

interface TemplateMetaRow {
  id: string;
  name: string;
  tagline: string;
  description: string;
  featured: boolean;
  enabled: boolean;
  deleted: boolean;
  sortOrder: number;
  coverKey: string;
}

function merge(rows: TemplateMetaRow[], enabledOnly: boolean): InvitationTemplateCard[] {
  const saved = new Map(rows.map((row) => [row.id, row]));
  return codeTemplateCards()
    .filter((card) => !saved.get(card.id)?.deleted)
    .map((card) => {
      const row = saved.get(card.id);
      if (!row) return card;
      return {
        ...card,
        name: row.name || card.name,
        tagline: row.tagline,
        description: row.description,
        featured: row.featured,
        enabled: row.enabled,
        sortOrder: row.sortOrder,
        coverUrl: row.coverKey ? publicUrl(row.coverKey) : card.coverUrl,
      };
    })
    .filter((card) => !enabledOnly || card.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "vi"));
}

async function templateMetaColumns(tx: Tx): Promise<Set<string>> {
  const rows = await tx<Array<{ columnName: string }>>`
    select column_name from information_schema.columns
    where table_schema = current_schema() and table_name = 'invitation_template_meta'`;
  return new Set(rows.map((row) => row.columnName));
}

async function loadTemplateRows(tx: Tx): Promise<TemplateMetaRow[]> {
  const columns = await templateMetaColumns(tx);
  if (!columns.size) return [];
  if (columns.has("deleted")) {
    return tx<TemplateMetaRow[]>`
      select id, name, tagline, description, featured, enabled, coalesce(deleted, false) as deleted, sort_order, cover_key
      from invitation_template_meta`;
  }
  const rows = await tx<Omit<TemplateMetaRow, "deleted">[]>`
    select id, name, tagline, description, featured, enabled, sort_order, cover_key
    from invitation_template_meta`;
  return rows.map((row) => ({ ...row, deleted: false }));
}

export async function listInvitationTemplates(tx: Tx, enabledOnly: boolean): Promise<InvitationTemplateCard[]> {
  return merge(await loadTemplateRows(tx), enabledOnly);
}

// A studio may keep using the template already saved on an invitation after it is hidden.
export async function templateSelectable(tx: Tx, templateId: string, keepId?: string): Promise<string | null> {
  if (!isInvitationTemplateId(templateId)) return "Mẫu thiệp không hợp lệ.";
  if (keepId && keepId === templateId) return null;
  const columns = await templateMetaColumns(tx);
  if (!columns.size) return null;
  const [row] = columns.has("deleted")
    ? await tx<Array<{ enabled: boolean; deleted: boolean }>>`
        select enabled, coalesce(deleted, false) as deleted from invitation_template_meta where id = ${templateId}`
    : await tx<Array<{ enabled: boolean; deleted: boolean }>>`
        select enabled, false as deleted from invitation_template_meta where id = ${templateId}`;
  if (row?.deleted) return "Mẫu thiệp này không còn trên nền tảng.";
  if (row && !row.enabled) return "Mẫu thiệp này đang được tắt.";
  return null;
}

export async function saveInvitationTemplate(
  tx: Tx,
  id: string,
  input: { name: string; tagline: string; description: string; featured: boolean; enabled: boolean },
): Promise<InvitationTemplateCard | null> {
  if (!isInvitationTemplateId(id)) return null;
  const base = codeTemplateCards().find((card) => card.id === id)!;
  await tx`
    insert into invitation_template_meta (id, name, tagline, description, featured, enabled, sort_order, updated_at)
    values (${id}, ${input.name}, ${input.tagline}, ${input.description}, ${input.featured}, ${input.enabled}, ${base.sortOrder}, now())
    on conflict (id) do update set
      name = excluded.name,
      tagline = excluded.tagline,
      description = excluded.description,
      featured = excluded.featured,
      enabled = excluded.enabled,
      updated_at = now()`;
  const [card] = (await listInvitationTemplates(tx, false)).filter((item) => item.id === id);
  return card || null;
}

export async function orderInvitationTemplates(tx: Tx, ids: string[]): Promise<InvitationTemplateCard[]> {
  const known = ids.filter((id, index) => isInvitationTemplateId(id) && ids.indexOf(id) === index);
  for (const [index, id] of known.entries()) {
    const base = codeTemplateCards().find((card) => card.id === id)!;
    await tx`
      insert into invitation_template_meta (id, name, tagline, description, featured, enabled, sort_order, updated_at)
      values (${id}, ${base.name}, ${base.tagline}, ${base.description}, ${base.featured}, ${base.enabled}, ${index}, now())
      on conflict (id) do update set sort_order = ${index}, updated_at = now()`;
  }
  return listInvitationTemplates(tx, false);
}

export async function setInvitationTemplateCover(tx: Tx, id: string, coverKey: string): Promise<string | null> {
  if (!isInvitationTemplateId(id)) return null;
  const base = codeTemplateCards().find((card) => card.id === id)!;
  const [existing] = await tx<Array<{ coverKey: string }>>`select cover_key from invitation_template_meta where id = ${id}`;
  await tx`
    insert into invitation_template_meta (id, name, tagline, description, featured, enabled, sort_order, cover_key, updated_at)
    values (${id}, ${base.name}, ${base.tagline}, ${base.description}, ${base.featured}, ${base.enabled}, ${base.sortOrder}, ${coverKey}, now())
    on conflict (id) do update set cover_key = ${coverKey}, updated_at = now()`;
  const previous = existing?.coverKey || "";
  return previous && previous !== coverKey ? previous : "";
}

function visibleTemplateIds(rows: TemplateMetaRow[]): string[] {
  const saved = new Map(rows.map((row) => [row.id, row]));
  return codeTemplateCards()
    .map((card) => card.id)
    .filter((id) => !saved.get(id)?.deleted);
}

export async function deleteInvitationTemplate(tx: Tx, id: string): Promise<{ error: string } | { coverKey: string }> {
  if (!isInvitationTemplateId(id)) return { error: "Không có mẫu thiệp này." };
  const columns = await templateMetaColumns(tx);
  if (columns.size && !columns.has("deleted")) {
    return { error: "Cơ sở dữ liệu chưa cập nhật. Chạy npm run db:migrate trên Neon rồi thử lại." };
  }
  const rows = await loadTemplateRows(tx);
  const visible = visibleTemplateIds(rows);
  if (visible.length <= 1 && visible[0] === id) return { error: "Không thể xóa mẫu thiệp cuối cùng." };

  const base = codeTemplateCards().find((card) => card.id === id)!;
  const row = rows.find((item) => item.id === id);
  const coverKey = row?.coverKey || "";

  await tx`
    insert into invitation_template_meta (id, name, tagline, description, featured, enabled, deleted, sort_order, cover_key, updated_at)
    values (${id}, ${row?.name || base.name}, ${row?.tagline ?? base.tagline}, ${row?.description ?? base.description}, ${row?.featured ?? base.featured}, false, true, ${row?.sortOrder ?? base.sortOrder}, '', now())
    on conflict (id) do update set
      enabled = false,
      deleted = true,
      cover_key = '',
      updated_at = now()`;

  return { coverKey };
}
