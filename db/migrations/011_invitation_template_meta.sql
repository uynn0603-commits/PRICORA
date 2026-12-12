-- Display settings for the built-in invitation templates. The visual design stays in
-- code; this row only stores the name, order, visibility and cover the platform admin sets.
-- Not tenant data, so it has no studio policy. The API is the only writer.

create table invitation_template_meta (
  id text primary key,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  featured boolean not null default false,
  enabled boolean not null default true,
  sort_order integer not null default 0,
  cover_key text not null default '',
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on invitation_template_meta to picora_app;
