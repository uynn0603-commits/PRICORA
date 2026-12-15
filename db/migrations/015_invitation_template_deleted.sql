alter table invitation_template_meta
  add column if not exists deleted boolean not null default false;