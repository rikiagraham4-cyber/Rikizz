drop function if exists public.office_payroll_attendance_summary(uuid,date,date);

create function public.office_payroll_attendance_summary(
  p_employee_user_id uuid,
  p_period_start date,
  p_period_end date
)
returns table(
  present_days integer,
  late_days integer,
  permission_days integer,
  sick_days integer,
  leave_days integer,
  recorded_days integer
)
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_role text;
  v_scope_type text;
  v_village uuid;
  v_active boolean;
begin
  if auth.uid() is null then
    raise exception 'Sesi login tidak valid';
  end if;

  select s.role, s.scope_type, s.village_id, s.is_active
    into v_role, v_scope_type, v_village, v_active
  from public.office_staff s
  where s.user_id = auth.uid()
  limit 1;

  if not found or v_active is distinct from true
     or v_scope_type is distinct from 'desa'
     or v_role is distinct from 'bendahara_desa'
     or v_village is null then
    raise exception 'Hanya Bendahara Desa aktif yang dapat meminta rekap payroll';
  end if;

  if p_employee_user_id is null or p_period_start is null
     or p_period_end is null or p_period_end < p_period_start then
    raise exception 'Pegawai atau periode tidak valid';
  end if;

  if not exists (
    select 1
    from public.office_staff s
    where s.user_id = p_employee_user_id
      and s.village_id = v_village
      and s.scope_type = 'desa'
      and s.is_active = true
  ) then
    raise exception 'Pegawai tidak berada pada wilayah kerja Bendahara';
  end if;

  return query
  select
    (select count(distinct a.work_date)::int
       from public.office_attendance_records a
      where a.employee_user_id = p_employee_user_id
        and a.work_date between p_period_start and p_period_end
        and a.check_in_at is not null),
    (select count(distinct a.work_date)::int
       from public.office_attendance_records a
      where a.employee_user_id = p_employee_user_id
        and a.work_date between p_period_start and p_period_end
        and a.check_in_at is not null
        and (a.check_in_at at time zone 'Asia/Makassar')::time > time '08:00'),
    (select count(distinct d.day::date)::int
       from public.office_staff_leave_requests r
       cross join lateral generate_series(
         greatest(r.date_from, p_period_start)::timestamp,
         least(r.date_to, p_period_end)::timestamp,
         interval '1 day'
       ) d(day)
      where r.employee_user_id = p_employee_user_id
        and r.village_id = v_village
        and r.leave_type = 'izin'
        and r.status = 'approved'
        and r.date_from <= p_period_end
        and r.date_to >= p_period_start
        and extract(isodow from d.day) between 1 and 6),
    (select count(distinct d.day::date)::int
       from public.office_staff_leave_requests r
       cross join lateral generate_series(
         greatest(r.date_from, p_period_start)::timestamp,
         least(r.date_to, p_period_end)::timestamp,
         interval '1 day'
       ) d(day)
      where r.employee_user_id = p_employee_user_id
        and r.village_id = v_village
        and r.leave_type = 'sakit'
        and r.status = 'approved'
        and r.date_from <= p_period_end
        and r.date_to >= p_period_start
        and extract(isodow from d.day) between 1 and 6),
    (select count(distinct d.day::date)::int
       from public.office_staff_leave_requests r
       cross join lateral generate_series(
         greatest(r.date_from, p_period_start)::timestamp,
         least(r.date_to, p_period_end)::timestamp,
         interval '1 day'
       ) d(day)
      where r.employee_user_id = p_employee_user_id
        and r.village_id = v_village
        and r.leave_type = 'cuti'
        and r.status = 'approved'
        and r.date_from <= p_period_end
        and r.date_to >= p_period_start
        and extract(isodow from d.day) between 1 and 6),
    (select count(distinct a.work_date)::int
       from public.office_attendance_records a
      where a.employee_user_id = p_employee_user_id
        and a.work_date between p_period_start and p_period_end
        and a.check_in_at is not null);
end
$function$;

revoke all on function public.office_payroll_attendance_summary(uuid,date,date) from public, anon;
grant execute on function public.office_payroll_attendance_summary(uuid,date,date) to authenticated;
