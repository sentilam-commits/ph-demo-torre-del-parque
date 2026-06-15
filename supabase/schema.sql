create extension if not exists pgcrypto;

create table if not exists public.buildings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  currency text not null default 'USD',
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  building_id uuid references public.buildings(id) on delete cascade,
  role text not null check (role in ('admin', 'owner')),
  full_name text not null,
  email text not null,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.buildings(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete restrict,
  code text not null,
  floor text,
  monthly_fee numeric(10,2) not null default 0,
  created_at timestamptz not null default now(),
  unique (building_id, code)
);

create table if not exists public.charges (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.buildings(id) on delete cascade,
  unit_id uuid not null references public.units(id) on delete cascade,
  type text not null check (type in ('monthly_fee', 'arrears', 'special_assessment', 'fine')),
  title text not null,
  description text,
  amount numeric(10,2) not null check (amount > 0),
  due_date date,
  period_month date,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  voided_at timestamptz
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.buildings(id) on delete cascade,
  unit_id uuid not null references public.units(id) on delete cascade,
  submitted_by uuid not null references public.profiles(id) on delete restrict,
  amount numeric(10,2) not null check (amount > 0),
  receipt_path text,
  receipt_mime_type text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  rejection_reason text
);

create table if not exists public.payment_allocations (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete cascade,
  charge_id uuid not null references public.charges(id) on delete cascade,
  amount numeric(10,2) not null check (amount > 0),
  created_at timestamptz not null default now(),
  unique (payment_id, charge_id)
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.buildings(id) on delete cascade,
  title text not null,
  body text not null,
  published_at timestamptz not null default now(),
  created_by uuid references public.profiles(id) on delete set null
);

create index if not exists idx_profiles_building on public.profiles(building_id);
create index if not exists idx_units_building on public.units(building_id);
create index if not exists idx_units_owner on public.units(owner_id);
create index if not exists idx_charges_unit on public.charges(unit_id);
create index if not exists idx_payments_unit_status on public.payments(unit_id, status);
create index if not exists idx_announcements_building on public.announcements(building_id, published_at desc);

alter table public.buildings enable row level security;
alter table public.profiles enable row level security;
alter table public.units enable row level security;
alter table public.charges enable row level security;
alter table public.payments enable row level security;
alter table public.payment_allocations enable row level security;
alter table public.announcements enable row level security;

create or replace function public.is_building_member(target_building_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and building_id = target_building_id
  );
$$;

create or replace function public.is_building_admin(target_building_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and building_id = target_building_id
      and role = 'admin'
  );
$$;

create or replace function public.owns_unit(target_unit_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.units
    where id = target_unit_id
      and owner_id = auth.uid()
  );
$$;

drop policy if exists "building members can read buildings" on public.buildings;
create policy "building members can read buildings"
on public.buildings for select
using (public.is_building_member(id));

drop policy if exists "members can read building profiles" on public.profiles;
create policy "members can read building profiles"
on public.profiles for select
using (id = auth.uid() or public.is_building_admin(building_id));

drop policy if exists "users can update own profile" on public.profiles;
create policy "users can update own profile"
on public.profiles for update
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "members can read units" on public.units;
create policy "members can read units"
on public.units for select
using (owner_id = auth.uid() or public.is_building_admin(building_id));

drop policy if exists "admins can manage units" on public.units;
create policy "admins can manage units"
on public.units for all
using (public.is_building_admin(building_id))
with check (public.is_building_admin(building_id));

drop policy if exists "members can read charges" on public.charges;
create policy "members can read charges"
on public.charges for select
using (public.owns_unit(unit_id) or public.is_building_admin(building_id));

drop policy if exists "admins can insert charges" on public.charges;
create policy "admins can insert charges"
on public.charges for insert
with check (public.is_building_admin(building_id));

drop policy if exists "admins can update charges" on public.charges;
create policy "admins can update charges"
on public.charges for update
using (public.is_building_admin(building_id))
with check (public.is_building_admin(building_id));

drop policy if exists "admins and owners can read payments" on public.payments;
create policy "admins and owners can read payments"
on public.payments for select
using (public.is_building_admin(building_id) or public.owns_unit(unit_id));

drop policy if exists "owners can insert own payments" on public.payments;
create policy "owners can insert own payments"
on public.payments for insert
with check (
  submitted_by = auth.uid()
  and public.owns_unit(unit_id)
  and status = 'pending'
);

drop policy if exists "admins can update payments" on public.payments;
create policy "admins can update payments"
on public.payments for update
using (public.is_building_admin(building_id))
with check (public.is_building_admin(building_id));

drop policy if exists "members can read allocations" on public.payment_allocations;
create policy "members can read allocations"
on public.payment_allocations for select
using (
  exists (
    select 1
    from public.charges c
    where c.id = charge_id
      and (public.owns_unit(c.unit_id) or public.is_building_admin(c.building_id))
  )
);

drop policy if exists "admins can insert allocations" on public.payment_allocations;
create policy "admins can insert allocations"
on public.payment_allocations for insert
with check (
  exists (
    select 1
    from public.charges c
    where c.id = charge_id
      and public.is_building_admin(c.building_id)
  )
);

drop policy if exists "members can read announcements" on public.announcements;
create policy "members can read announcements"
on public.announcements for select
using (public.is_building_member(building_id));

drop policy if exists "admins can insert announcements" on public.announcements;
create policy "admins can insert announcements"
on public.announcements for insert
with check (public.is_building_admin(building_id));

create or replace function public.approve_payment(target_payment_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  payment_record public.payments%rowtype;
  remaining numeric(10,2);
  charge_record record;
  allocation_amount numeric(10,2);
begin
  select *
  into payment_record
  from public.payments
  where id = target_payment_id
  for update;

  if not found then
    raise exception 'payment_not_found';
  end if;

  if not public.is_building_admin(payment_record.building_id) then
    raise exception 'not_authorized';
  end if;

  if payment_record.status <> 'pending' then
    raise exception 'payment_not_pending';
  end if;

  update public.payments
  set status = 'approved',
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      rejection_reason = null
  where id = target_payment_id;

  remaining := payment_record.amount;

  for charge_record in
    select
      c.id,
      c.amount - coalesce(sum(case when approved_payments.status = 'approved' then pa.amount else 0 end), 0) as balance
    from public.charges c
    left join public.payment_allocations pa on pa.charge_id = c.id
    left join public.payments approved_payments on approved_payments.id = pa.payment_id
    where c.unit_id = payment_record.unit_id
      and c.voided_at is null
    group by c.id, c.amount, c.due_date, c.created_at
    having c.amount - coalesce(sum(case when approved_payments.status = 'approved' then pa.amount else 0 end), 0) > 0
    order by c.due_date nulls last, c.created_at
  loop
    exit when remaining <= 0;
    allocation_amount := least(charge_record.balance, remaining);

    insert into public.payment_allocations (payment_id, charge_id, amount)
    values (target_payment_id, charge_record.id, allocation_amount);

    remaining := remaining - allocation_amount;
  end loop;
end;
$$;

create or replace function public.reject_payment(target_payment_id uuid, reason text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  payment_record public.payments%rowtype;
begin
  select *
  into payment_record
  from public.payments
  where id = target_payment_id
  for update;

  if not found then
    raise exception 'payment_not_found';
  end if;

  if not public.is_building_admin(payment_record.building_id) then
    raise exception 'not_authorized';
  end if;

  if payment_record.status <> 'pending' then
    raise exception 'payment_not_pending';
  end if;

  update public.payments
  set status = 'rejected',
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      rejection_reason = coalesce(reason, 'Comprobante rechazado por administracion.')
  where id = target_payment_id;
end;
$$;

grant execute on function public.approve_payment(uuid) to authenticated;
grant execute on function public.reject_payment(uuid, text) to authenticated;

drop view if exists public.account_movements;
drop view if exists public.unit_account_summary;
drop view if exists public.charge_balances;

create view public.charge_balances
with (security_invoker = true)
as
select
  c.*,
  c.amount as original_amount,
  coalesce(sum(case when p.status = 'approved' then pa.amount else 0 end), 0) as paid_amount,
  c.amount - coalesce(sum(case when p.status = 'approved' then pa.amount else 0 end), 0) as balance
from public.charges c
left join public.payment_allocations pa on pa.charge_id = c.id
left join public.payments p on p.id = pa.payment_id
where c.voided_at is null
group by c.id;

create view public.unit_account_summary
with (security_invoker = true)
as
select
  u.id as unit_id,
  u.building_id,
  u.code,
  u.monthly_fee,
  pr.full_name as owner_name,
  pr.email as owner_email,
  coalesce(sum(cb.balance), 0) as total_due,
  case when coalesce(sum(cb.balance), 0) <= 0 then 'al_dia' else 'con_mora' end as account_status,
  coalesce(sum(cb.balance) filter (where cb.type = 'monthly_fee'), 0) as monthly_fee_due,
  coalesce(sum(cb.balance) filter (where cb.type = 'arrears'), 0) as arrears_due,
  coalesce(sum(cb.balance) filter (where cb.type = 'special_assessment'), 0) as special_assessment_due,
  coalesce(sum(cb.balance) filter (where cb.type = 'fine'), 0) as fines_due,
  coalesce((
    select sum(pay.amount)
    from public.payments pay
    where pay.unit_id = u.id
      and pay.status = 'pending'
  ), 0) as pending_payments
from public.units u
join public.profiles pr on pr.id = u.owner_id
left join public.charge_balances cb on cb.unit_id = u.id
group by u.id, pr.full_name, pr.email;

create view public.account_movements
with (security_invoker = true)
as
select
  c.id,
  c.building_id,
  c.unit_id,
  c.due_date::timestamptz as movement_date,
  'charge'::text as movement_kind,
  c.type as movement_type,
  c.title,
  c.description,
  c.amount,
  case when cb.balance <= 0 then 'paid' else 'open' end as status,
  c.id as source_id
from public.charges c
join public.charge_balances cb on cb.id = c.id
where c.voided_at is null
union all
select
  p.id,
  p.building_id,
  p.unit_id,
  coalesce(p.reviewed_at, p.submitted_at) as movement_date,
  'payment'::text as movement_kind,
  'payment'::text as movement_type,
  case when p.status = 'approved' then 'Pago confirmado' else 'Pago registrado' end as title,
  p.rejection_reason as description,
  -p.amount as amount,
  p.status,
  p.id as source_id
from public.payments p;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'payment-receipts',
  'payment-receipts',
  false,
  10485760,
  array['image/png', 'image/jpeg', 'image/webp', 'application/pdf']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "owners can upload own receipts" on storage.objects;
create policy "owners can upload own receipts"
on storage.objects for insert
with check (
  bucket_id = 'payment-receipts'
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop policy if exists "owners can read own receipts" on storage.objects;
create policy "owners can read own receipts"
on storage.objects for select
using (
  bucket_id = 'payment-receipts'
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop policy if exists "admins can read receipts" on storage.objects;
create policy "admins can read receipts"
on storage.objects for select
using (
  bucket_id = 'payment-receipts'
  and exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'
  )
);
