-- Jane: daily water tracking for the Diet page. Run ONCE in Supabase -> SQL Editor.
create table if not exists public.water_logs (
  id bigint generated always as identity primary key,
  date date not null default (now() at time zone 'Asia/Kolkata')::date,
  ml integer not null check (ml > 0 and ml <= 5000),
  created_at timestamptz not null default now()
);
create index if not exists water_logs_date_idx on public.water_logs (date);
alter table public.water_logs enable row level security;
drop policy if exists jane_owner_all on public.water_logs;
create policy jane_owner_all on public.water_logs for all to authenticated
  using (public.jane_is_owner()) with check (public.jane_is_owner());
grant select, insert, update, delete on public.water_logs to authenticated;
