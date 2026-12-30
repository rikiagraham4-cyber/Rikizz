-- DRAFT ONLY: tighten direct attendance-row and photo access.
-- Apply only AFTER the Camat/Sekretaris Kecamatan frontend uses
-- office_camat_village_attendance_summary() and passes staging tests.
-- Employee self-access and same-village village-office access are preserved.

drop policy if exists office_attendance_records_read on public.office_attendance_records;

create policy office_attendance_records_read
on public.office_attendance_records
for select
to authenticated
using (
  employee_user_id = (select auth.uid())
  or exists (
    select 1
    from public.office_staff me
    join public.office_staff employee
      on employee.user_id = office_attendance_records.employee_user_id
    where me.user_id = (select auth.uid())
      and me.is_active = true
      and me.role = 'kepala_desa'
      and me.scope_type = 'desa'
      and employee.is_active = true
      and employee.scope_type = 'desa'
      and me.village_id = employee.village_id
  )
);

drop policy if exists office_attendance_photos_read on storage.objects;

create policy office_attendance_photos_read
on storage.objects
for select
to authenticated
using (
  bucket_id = 'office-attendance-photos'
  and (
    (storage.foldername(name))[1] = (select (auth.uid())::text)
    or exists (
      select 1
      from public.office_attendance_records r
      join public.office_staff me
        on me.user_id = (select auth.uid())
       and me.is_active = true
       and me.scope_type = 'desa'
      join public.office_staff employee
        on employee.user_id = r.employee_user_id
       and employee.is_active = true
       and employee.scope_type = 'desa'
      where (r.check_in_photo_path = objects.name or r.check_out_photo_path = objects.name)
        and me.village_id = employee.village_id
        and me.role in ('kepala_desa', 'sekretaris_desa', 'bendahara_desa', 'operator_desa')
    )
  )
);
