-- Optional classroom practice points, independent of formal assessment records.
create table public.mba_ob_lab_completions (
 student_id uuid not null references public.mba_ob_students(id) on delete cascade,
 case_id smallint not null check (case_id in (40,41,42,43,44,45,50,51,52)),
 lens smallint not null check (lens between 0 and 2),
 decision smallint not null check (decision between 0 and 1),
 revision smallint not null check (revision between 0 and 1),
 completed_at timestamptz not null default now(),
 primary key (student_id, case_id)
);
alter table public.mba_ob_lab_completions enable row level security;
revoke all on public.mba_ob_lab_completions from public, anon, authenticated;
grant select,insert on public.mba_ob_lab_completions to service_role;
