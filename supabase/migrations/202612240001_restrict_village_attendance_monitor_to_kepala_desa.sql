-- Limit cross-employee attendance records to the village head for the same village.
-- Staff can always read their own attendance; district leadership retains its existing scope.
drop policy if exists office_attendance_records_read on public.office_attendance_records;

create policy office_attendance_records_read
on public.office_attendance_records
for select
to authenticated
using (
  employee_user_id = (select auth.uid())
  or exists (
    select 1
    from public.office_staff s
    where s.user_id = (select auth.uid())
      and s.is_active = true
      and (
        s.role in ('camat', 'sekretaris_kecamatan')
        or (
          s.role = 'kepala_desa'
          and s.scope_type = 'desa'
          and s.village_id = (
            select me.village_id
            from public.office_staff me
            where me.user_id = office_attendance_records.employee_user_id
              and me.scope_type = 'desa'
          )
        )
      )
  )
);
