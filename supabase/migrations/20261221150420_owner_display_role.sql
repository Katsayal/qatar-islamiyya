alter table public.profiles
  add column owner_display_role text not null default 'owner'
  check (owner_display_role in ('owner', 'staff'));

comment on column public.profiles.owner_display_role is
  'Display-only role badge preference for owners; never used for authorization.';