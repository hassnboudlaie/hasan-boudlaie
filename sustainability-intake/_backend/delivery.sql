create table public.hb_sustainability_reports (
  receipt uuid primary key,
  submitted_at timestamptz not null default now(),
  report text not null check (char_length(report) between 80 and 80000),
  emailed_at timestamptz,
  email_message_id text
);

alter table public.hb_sustainability_reports enable row level security;
revoke all on table public.hb_sustainability_reports from public, anon, authenticated;
grant select, update on table public.hb_sustainability_reports to service_role;
create index hb_sustainability_reports_submitted_idx
  on public.hb_sustainability_reports (submitted_at);

create function public.hb_submit_sustainability_report(p_receipt uuid, p_report text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_report text;
begin
  if p_receipt is null or p_report is null or char_length(p_report) not between 80 and 80000
     or not starts_with(p_report, 'نیازسنجی ارزیابی پایداری وزارتخانه | HB Hub') then
    raise sqlstate 'PT400' using message = 'invalid_report';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(18752013);
  select report into existing_report from public.hb_sustainability_reports where receipt = p_receipt;
  if found then
    if existing_report is distinct from p_report then
      raise sqlstate 'PT409' using message = 'receipt_conflict';
    end if;
    return p_receipt;
  end if;

  if (select count(*) from public.hb_sustainability_reports
      where submitted_at >= now() - interval '1 hour') >= 60 then
    raise sqlstate 'PT429' using message = 'submission_limit';
  end if;

  insert into public.hb_sustainability_reports (receipt, report) values (p_receipt, p_report);
  return p_receipt;
end;
$$;

revoke all on function public.hb_submit_sustainability_report(uuid, text) from public, anon, authenticated;
grant execute on function public.hb_submit_sustainability_report(uuid, text) to anon, authenticated;
