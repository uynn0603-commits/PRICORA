-- Guestbook entries guests leave on a published invitation. Written through the public API only.

create table invitation_wishes (
  id text primary key,
  invitation_id text not null references invitations (id) on delete cascade,
  studio_id text not null references studios (id) on delete cascade,
  name text not null,
  message text not null,
  created_at timestamptz not null default now()
);
create index invitation_wishes_invitation_idx on invitation_wishes (invitation_id, created_at desc);
create index invitation_wishes_studio_idx on invitation_wishes (studio_id);

alter table invitation_wishes enable row level security;
create policy invitation_wishes_tenant on invitation_wishes using (app_can_access(studio_id)) with check (app_can_access(studio_id));
grant select, insert, update, delete on invitation_wishes to picora_app;
