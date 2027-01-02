-- Menui Digital — draft security hardening for Wawongkolono activity records.
-- This migration is proposed only. It has NOT been applied to Supabase production.
-- Preserve SELECT behavior; preserve the existing role/scope predicate for INSERT and UPDATE;
-- remove direct DELETE access from authenticated users.

drop policy if exists office_activities_write on public.office_activities;

drop policy if exists office_activities_insert_scope on public.office_activities;
create policy office_activities_insert_scope
on public.office_activities
for insert to authenticated
with check (
  public.office_can_access_village(
    village_id,
    array['kepala_desa','sekretaris_desa','operator_desa','kaur_desa','kasi_desa']
  )
);

drop policy if exists office_activities_update_scope on public.office_activities;
create policy office_activities_update_scope
on public.office_activities
for update to authenticated
using (
  public.office_can_access_village(
    village_id,
    array['kepala_desa','sekretaris_desa','operator_desa','kaur_desa','kasi_desa']
  )
)
with check (
  public.office_can_access_village(
    village_id,
    array['kepala_desa','sekretaris_desa','operator_desa','kaur_desa','kasi_desa']
  )
);

-- RLS remains enabled. No DELETE policy is created for authenticated.
-- Table owner/postgres and service_role behavior are not changed by this statement.
revoke delete on table public.office_activities from authenticated;
