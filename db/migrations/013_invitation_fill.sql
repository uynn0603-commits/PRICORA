-- Secret fill link so the couple can submit names, parents, date and venue as a draft.
-- Studio reviews the diff, then publishes. Token is unguessable; published invitations reject further edits.

alter table invitations
  add column fill_token text not null default replace(gen_random_uuid()::text, '-', ''),
  add column fill_changes jsonb not null default '[]'::jsonb,
  add column customer_updated_at timestamptz,
  add column fill_seen_at timestamptz;

create unique index invitations_fill_token_idx on invitations (fill_token);
