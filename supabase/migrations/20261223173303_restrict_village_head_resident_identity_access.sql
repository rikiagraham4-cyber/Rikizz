-- Applied to Supabase project vunoxzeeigqlokdjmglb on 2026-12-23.
-- Restrict resident identity data and resident/household writes to village staff.
-- Kepala Desa retains read-only access to resident/household summary data.

drop policy if exists office_resident_identity_read on public.office_resident_identity;
create policy office_resident_identity_read on public.office_resident_identity
for select to authenticated
using (office_can_access_village(village_id, ARRAY['operator_desa'::text, 'sekretaris_desa'::text]));

drop policy if exists office_resident_identity_insert on public.office_resident_identity;
create policy office_resident_identity_insert on public.office_resident_identity
for insert to authenticated
with check (office_can_access_village(village_id, ARRAY['operator_desa'::text, 'sekretaris_desa'::text]));

drop policy if exists office_resident_identity_update on public.office_resident_identity;
create policy office_resident_identity_update on public.office_resident_identity
for update to authenticated
using (office_can_access_village(village_id, ARRAY['operator_desa'::text, 'sekretaris_desa'::text]))
with check (office_can_access_village(village_id, ARRAY['operator_desa'::text, 'sekretaris_desa'::text]));

drop policy if exists office_households_write on public.office_households;
create policy office_households_write on public.office_households
for all to authenticated
using (office_can_access_village(village_id, ARRAY['operator_desa'::text, 'sekretaris_desa'::text]))
with check (office_can_access_village(village_id, ARRAY['operator_desa'::text, 'sekretaris_desa'::text]));

drop policy if exists office_residents_village_insert on public.office_residents;
create policy office_residents_village_insert on public.office_residents
for insert to authenticated
with check (office_can_access_village(village_id, ARRAY['sekretaris_desa'::text, 'operator_desa'::text]));

drop policy if exists office_residents_village_update on public.office_residents;
create policy office_residents_village_update on public.office_residents
for update to authenticated
using (office_can_access_village(village_id, ARRAY['sekretaris_desa'::text, 'operator_desa'::text]))
with check (office_can_access_village(village_id, ARRAY['sekretaris_desa'::text, 'operator_desa'::text]));
