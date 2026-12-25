-- Songs a studio uploaded, kept so later invitations can pick the same track by name.

create table studio_music (
  id text primary key,
  studio_id text not null references studios (id) on delete cascade,
  title text not null,
  storage_key text not null unique,
  created_at timestamptz not null default now()
);

create index studio_music_studio_idx on studio_music (studio_id, created_at desc);

alter table studio_music enable row level security;

create policy studio_music_tenant on studio_music
  using (app_can_access(studio_id))
  with check (app_can_access(studio_id));

grant select, insert, update, delete on studio_music to picora_app;
