create table public.team_studio_saves (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 label text not null check (length(label) between 1 and 300),
 entry jsonb not null check (jsonb_typeof(entry)='object' and entry ? 'values' and jsonb_typeof(entry->'values')='object' and octet_length(entry::text)<=131072)
);
create index team_studio_owner_time on public.team_studio_saves(owner_id,created_at desc,id);
alter table public.team_studio_saves enable row level security;
revoke all on public.team_studio_saves from public,anon,authenticated;
grant select,insert(label,entry),delete on public.team_studio_saves to authenticated;
create policy team_studio_personal on public.team_studio_saves for all to authenticated
 using(owner_id=(select auth.uid()) and (select public.sc_internal_access_allowed(array['admin','manager','operator'])))
 with check(owner_id=(select auth.uid()) and (select public.sc_internal_access_allowed(array['admin','manager','operator'])));
notify pgrst,'reload schema';