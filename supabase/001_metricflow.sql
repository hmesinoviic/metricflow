-- Run once in a new Supabase project using the SQL editor.
-- All database writes and analytics reads go through authenticated Next.js server APIs.
create table public.sites (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 name text not null check (length(trim(name)) between 1 and 60),
 origin text not null check (length(origin) <= 2048 and origin ~ '^https?://'),
 key text not null unique check (key ~ '^mf_[a-f0-9]{32}$'),
 created_at timestamptz not null default now(),
 unique(owner_id,origin)
);
create table public.metric_events (
 id uuid not null,
 site_id uuid not null references public.sites(id) on delete cascade,
 path text not null check (length(path) between 1 and 512 and left(path,1)='/'),
 referrer text not null check(length(referrer)<=253),
 session_id uuid not null,
 device text not null check(device in ('Desktop','Mobile','Tablet','Other')),
 created_at timestamptz not null default now(),
 primary key(site_id,id)
);
create index metric_events_site_time_idx on public.metric_events(site_id,created_at desc,id);
create index metric_events_retention_idx on public.metric_events(created_at);
alter table public.sites enable row level security;
alter table public.metric_events enable row level security;
revoke all on public.sites,public.metric_events from public,anon,authenticated;
grant select,insert,update,delete on public.sites to service_role;
grant select,insert,delete on public.metric_events to service_role;
-- A transactional, per-site rate limit for the public collection endpoint.
-- The browser never receives the service role key.
create function public.record_metric_event(p_event jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare site uuid := (p_event->>'site_id')::uuid; eventid uuid := (p_event->>'id')::uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(site::text,0));
  if exists(select 1 from public.metric_events where site_id=site and id=eventid) then return; end if;
  if (select count(*) from public.metric_events where site_id=site and created_at>=now()-interval '1 minute')>=300 then
    raise exception 'rate limit exceeded';
  end if;
  insert into public.metric_events(id,site_id,path,referrer,session_id,device)
  values(eventid,site,p_event->>'path',p_event->>'referrer',(p_event->>'session_id')::uuid,p_event->>'device');
end;
$$;
revoke all on function public.record_metric_event(jsonb) from public,anon,authenticated;
grant execute on function public.record_metric_event(jsonb) to service_role;
-- Optional retention: schedule this SQL with Supabase's own scheduler or run manually.
-- delete from public.metric_events where created_at < now() - interval '180 days';
