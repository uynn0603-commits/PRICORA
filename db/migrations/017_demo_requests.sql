-- Demo bookings from the public landing page. Not tenant data.

create table demo_requests (
  id text primary key,
  studio_name text not null,
  contact_name text not null,
  phone text not null,
  email text not null,
  preferred_time text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

grant select, insert on demo_requests to picora_app;
