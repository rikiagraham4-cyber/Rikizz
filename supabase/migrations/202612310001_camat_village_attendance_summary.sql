-- DRAFT ONLY: server-side village attendance aggregates for Camat.
-- Not applied to Supabase. Review with the frontend refactor and access-policy change.
-- Returns aggregate counts only; never returns employee IDs, names, GPS, or photo paths.

create or replace function public.office_camat_village_attendance_summary(
  p_start_date date,
  p_end_date date
)
returns table (
  village_id uuid,
  village_name text,
  active_staff_count integer,
  employees_with_attendance integer,
  present_staff_days integer,
  izin_staff_days integer,
  sakit_staff_days integer,
  cuti_staff_days integer
)
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if auth.uid() is null then
    raise exception 'Silakan masuk terlebih dahulu.';
  end if;

  if p_start_date is null or p_end_date is null or p_end_date < p_start_date then
    raise exception 'Rentang tanggal tidak valid.';
  end if;

  if p_end_date - p_start_date > 366 then
    raise exception 'Rentang laporan maksimal 367 hari.';
  end if;

  if not exists (
    select 1 from public.office_staff actor
    where actor.user_id = auth.uid()
      and actor.is_active = true
      and actor.scope_type = 'kecamatan'
      and actor.role in ('camat', 'sekretaris_kecamatan')
  ) then
    raise exception 'Hanya Camat atau Sekretaris Kecamatan aktif yang dapat melihat rekap ini.';
  end if;

  return query
  with village_staff as (
    select s.user_id, s.village_id
    from public.office_staff s
    where s.is_active = true and s.scope_type = 'desa' and s.village_id is not null
  ),
  attendance_days as (
    select s.village_id, a.employee_user_id, a.work_date
    from public.office_attendance_records a
    join village_staff s on s.user_id = a.employee_user_id
    where a.work_date between p_start_date and p_end_date and a.check_in_at is not null
    group by s.village_id, a.employee_user_id, a.work_date
  ),
  attendance_totals as (
    select d.village_id,
      count(distinct d.employee_user_id)::integer as employees_with_attendance,
      count(*)::integer as present_staff_days
    from attendance_days d group by d.village_id
  ),
  raw_approved_leave_days as (
    select s.village_id, l.employee_user_id, day_item.day::date as leave_day, l.leave_type
    from public.office_staff_leave_requests l
    join village_staff s on s.user_id = l.employee_user_id and s.village_id = l.village_id
    cross join lateral generate_series(
      greatest(l.date_from, p_start_date)::timestamp,
      least(l.date_to, p_end_date)::timestamp,
      interval '1 day'
    ) as day_item(day)
    where l.status = 'approved'
      and l.date_from <= p_end_date and l.date_to >= p_start_date
      and not exists (
        select 1 from attendance_days ad
        where ad.employee_user_id = l.employee_user_id and ad.work_date = day_item.day::date
      )
    group by s.village_id, l.employee_user_id, day_item.day::date, l.leave_type
  ),
  -- Conflicting approved leave types on the same employee-day are excluded
  -- until resolved, so one person-day cannot inflate multiple categories.
  approved_leave_days as (
    select d.village_id, d.employee_user_id, d.leave_day, min(d.leave_type) as leave_type
    from raw_approved_leave_days d
    group by d.village_id, d.employee_user_id, d.leave_day
    having count(distinct d.leave_type) = 1
  ),
  leave_totals as (
    select d.village_id,
      count(*) filter (where d.leave_type = 'izin')::integer as izin_staff_days,
      count(*) filter (where d.leave_type = 'sakit')::integer as sakit_staff_days,
      count(*) filter (where d.leave_type = 'cuti')::integer as cuti_staff_days
    from approved_leave_days d group by d.village_id
  ),
  staff_totals as (
    select s.village_id, count(*)::integer as active_staff_count
    from village_staff s group by s.village_id
  )
  select v.id, v.name,
    coalesce(st.active_staff_count, 0),
    coalesce(at.employees_with_attendance, 0),
    coalesce(at.present_staff_days, 0),
    coalesce(lt.izin_staff_days, 0),
    coalesce(lt.sakit_staff_days, 0),
    coalesce(lt.cuti_staff_days, 0)
  from public.office_villages v
  left join staff_totals st on st.village_id = v.id
  left join attendance_totals at on at.village_id = v.id
  left join leave_totals lt on lt.village_id = v.id
  where v.kecamatan = 'Menui Kepulauan'
  order by v.name;
end;
$function$;

revoke all on function public.office_camat_village_attendance_summary(date, date) from public;
grant execute on function public.office_camat_village_attendance_summary(date, date) to authenticated;
