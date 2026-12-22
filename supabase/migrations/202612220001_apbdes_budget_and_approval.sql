-- Menui Digital: APBDes budget and expenditure approval workflow
-- Apply only after reviewing this migration and confirming the target Supabase project.
-- This file is intentionally not executed against production by this change.

begin;

create table if not exists public.office_village_budgets (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null,
  fiscal_year integer not null check (fiscal_year between 2020 and 2100),
  funding_source text not null check (funding_source in ('DD','ADD')),
  budget_amount numeric(16,2) not null check (budget_amount >= 0),
  document_path text,
  notes text,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (village_id, fiscal_year, funding_source)
);

create table if not exists public.office_finance_requests (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null,
  fiscal_year integer not null check (fiscal_year between 2020 and 2100),
  funding_source text not null check (funding_source in ('DD','ADD')),
  request_date date not null default current_date,
  description text not null check (length(trim(description)) > 0),
  category text not null check (length(trim(category)) > 0),
  amount numeric(16,2) not null check (amount > 0),
  status text not null default 'menunggu_persetujuan'
    check (status in ('menunggu_persetujuan','disetujui','ditolak','dibayar')),
  submitted_by uuid not null default auth.uid(),
  reviewed_by uuid,
  reviewed_at timestamptz,
  review_note text,
  paid_by uuid,
  paid_at timestamptz,
  paid_entry_id uuid unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists office_village_budgets_scope_idx
  on public.office_village_budgets (village_id, fiscal_year);
create index if not exists office_finance_requests_scope_idx
  on public.office_finance_requests (village_id, fiscal_year, status, request_date desc);

alter table public.office_village_budgets enable row level security;
alter table public.office_finance_requests enable row level security;

drop policy if exists office_village_budgets_read on public.office_village_budgets;
create policy office_village_budgets_read on public.office_village_budgets
for select to authenticated
using (public.office_can_access_village(village_id, array['camat','kepala_desa','bendahara_desa']));

drop policy if exists office_village_budgets_write on public.office_village_budgets;
create policy office_village_budgets_write on public.office_village_budgets
for all to authenticated
using (public.office_can_access_village(village_id, array['bendahara_desa']))
with check (public.office_can_access_village(village_id, array['bendahara_desa']));

drop policy if exists office_finance_requests_read on public.office_finance_requests;
create policy office_finance_requests_read on public.office_finance_requests
for select to authenticated
using (public.office_can_access_village(village_id, array['camat','kepala_desa','bendahara_desa']));

drop policy if exists office_finance_requests_submit on public.office_finance_requests;
create policy office_finance_requests_submit on public.office_finance_requests
for insert to authenticated
with check (
  submitted_by = auth.uid()
  and status = 'menunggu_persetujuan'
  and public.office_can_access_village(village_id, array['bendahara_desa'])
);

-- Only the village head can approve or reject. The row lock prevents simultaneous decisions.
create or replace function public.office_review_finance_request(
  p_request_id uuid,
  p_decision text,
  p_note text default null
) returns public.office_finance_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request public.office_finance_requests;
begin
  if auth.uid() is null then raise exception 'Sesi login tidak valid'; end if;
  if p_decision not in ('disetujui','ditolak') then raise exception 'Keputusan tidak valid'; end if;

  select * into v_request
  from public.office_finance_requests
  where id = p_request_id
  for update;

  if not found then raise exception 'Pengajuan tidak ditemukan'; end if;
  if not public.office_can_access_village(v_request.village_id, array['kepala_desa']) then
    raise exception 'Hanya Kepala Desa pada wilayah ini yang dapat memeriksa pengajuan';
  end if;
  if v_request.status <> 'menunggu_persetujuan' then
    raise exception 'Pengajuan sudah diproses';
  end if;

  update public.office_finance_requests
  set status = p_decision,
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      review_note = nullif(trim(coalesce(p_note,'')), ''),
      updated_at = now()
  where id = p_request_id
  returning * into v_request;

  return v_request;
end;
$$;

-- Payment is recorded atomically and is allowed only after approval.
create or replace function public.office_pay_finance_request(
  p_request_id uuid,
  p_reference_number text default null
) returns public.office_finance_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request public.office_finance_requests;
  v_entry_id uuid;
  v_reference text;
begin
  if auth.uid() is null then raise exception 'Sesi login tidak valid'; end if;

  select * into v_request
  from public.office_finance_requests
  where id = p_request_id
  for update;

  if not found then raise exception 'Pengajuan tidak ditemukan'; end if;
  if not public.office_can_access_village(v_request.village_id, array['bendahara_desa']) then
    raise exception 'Hanya Bendahara Desa pada wilayah ini yang dapat mencatat pembayaran';
  end if;
  if v_request.status <> 'disetujui' then
    raise exception 'Pembayaran hanya dapat dicatat setelah disetujui Kepala Desa';
  end if;

  v_reference := coalesce(nullif(trim(coalesce(p_reference_number,'')), ''),
                          'REQ-' || replace(v_request.id::text,'-',''));

  insert into public.office_finance_entries
    (village_id, entry_date, direction, category, description, amount, reference_number, created_by)
  values
    (v_request.village_id, current_date, 'Pengeluaran',
     v_request.funding_source || ' - ' || v_request.category,
     v_request.description, v_request.amount, v_reference, auth.uid())
  returning id into v_entry_id;

  update public.office_finance_requests
  set status = 'dibayar',
      paid_by = auth.uid(),
      paid_at = now(),
      paid_entry_id = v_entry_id,
      updated_at = now()
  where id = p_request_id
  returning * into v_request;

  return v_request;
end;
$$;

revoke all on function public.office_review_finance_request(uuid,text,text) from public;
revoke all on function public.office_pay_finance_request(uuid,text) from public;
grant execute on function public.office_review_finance_request(uuid,text,text) to authenticated;
grant execute on function public.office_pay_finance_request(uuid,text) to authenticated;

commit;
