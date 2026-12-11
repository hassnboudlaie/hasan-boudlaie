create table public.hb_case_audio_usage (
  day date not null,
  visitor_hash text not null,
  calls integer not null check (calls between 1 and 2),
  primary key (day, visitor_hash)
);
alter table public.hb_case_audio_usage enable row level security;
revoke all on public.hb_case_audio_usage from anon, authenticated;
grant select, insert, update, delete on public.hb_case_audio_usage to service_role;

create function public.hb_reserve_case_audio(p_hash text)
returns boolean language plpgsql set search_path = '' as $$
declare
  today date := (now() at time zone 'UTC')::date;
  total integer;
begin
  if p_hash is null or p_hash !~ '^[a-f0-9]{64}$' then return false; end if;
  perform pg_catalog.pg_advisory_xact_lock(438120061);
  delete from public.hb_case_audio_usage where day < today - 2;
  select coalesce(sum(calls), 0) into total from public.hb_case_audio_usage where day = today;
  if total >= 30 then return false; end if;
  insert into public.hb_case_audio_usage(day, visitor_hash, calls) values(today, p_hash, 1)
  on conflict(day, visitor_hash) do update set calls = hb_case_audio_usage.calls + 1
    where hb_case_audio_usage.calls < 2;
  return found;
end;
$$;
revoke all on function public.hb_reserve_case_audio(text) from public, anon, authenticated;
grant execute on function public.hb_reserve_case_audio(text) to service_role;
