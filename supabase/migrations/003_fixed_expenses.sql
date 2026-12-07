-- Jane: fixed daily expenses (metro, bus), logged automatically.
-- ALREADY APPLIED on Robin Expenses (Dec 2026). Kept here only as a record; do not run twice.
-- weekdays use ISO numbers: 1 = Mon ... 7 = Sun. pg_cron runs log_fixed_expenses() at :05 and :35 every hour.

create extension if not exists pg_cron;

create table public.fixed_expenses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  amount numeric not null check (amount > 0),
  category_id smallint not null references public.categories(id),
  account_id smallint references public.accounts(id),
  payment_mode text not null check (payment_mode in ('Cash','UPI')),
  weekdays smallint[] not null default '{1,2,3,4,5,6}' check (cardinality(weekdays) > 0 and weekdays <@ array[1,2,3,4,5,6,7]::smallint[]),
  at_time time not null default '09:00',
  start_date date not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.fixed_expenses enable row level security;
create policy jane_owner_all on public.fixed_expenses for all to authenticated using (public.jane_is_owner()) with check (public.jane_is_owner());

alter table public.expenses add column if not exists fixed_id uuid references public.fixed_expenses(id) on delete set null;
alter table public.expenses add column if not exists fixed_on date;
create unique index if not exists expenses_fixed_once on public.expenses (fixed_id, fixed_on) where fixed_id is not null;

create or replace function public.log_fixed_expenses() returns integer
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  with due as (
    select f.*, d::date as day
    from public.fixed_expenses f
    cross join lateral generate_series(f.start_date::timestamp, ((now() at time zone 'Asia/Kolkata')::date)::timestamp, interval '1 day') d
    where f.active and extract(isodow from d)::smallint = any (f.weekdays)
  ), ins as (
    insert into public.expenses (amount, spent_at, description, payment_mode, category_id, account_id, entry_type, fixed_id, fixed_on)
    select amount, (day + at_time) at time zone 'Asia/Kolkata', name, payment_mode, category_id, account_id, 'expense', id, day
    from due
    where (day + at_time) at time zone 'Asia/Kolkata' <= now()
    on conflict (fixed_id, fixed_on) where fixed_id is not null do nothing
    returning 1
  )
  select count(*) into n from ins;
  return n;
end $$;
revoke all on function public.log_fixed_expenses() from public, anon, authenticated;

select cron.schedule('jane-log-fixed-expenses', '5,35 * * * *', $$select public.log_fixed_expenses()$$);

insert into public.fixed_expenses (name, amount, category_id, account_id, payment_mode, weekdays, at_time, start_date, active) values
  ('DTDC bus', 25, 1, 1, 'Cash', '{1,2,3,4,5,6}', '18:30', '2026-12-08', true),
  ('Metro: Trilokpuri to Sarojini Nagar', 43, 1, 2, 'UPI', '{1,2,3,4,5,6}', '08:30', '2026-12-08', true);
