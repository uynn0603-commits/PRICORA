-- Suggested background tracks the platform admin uploads. Studios pick one or
-- upload their own MP3. Not tenant data; the API is the only writer.

create table platform_music (
  id text primary key,
  title text not null,
  artist text not null default '',
  storage_key text not null unique,
  enabled boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on platform_music to picora_app;
