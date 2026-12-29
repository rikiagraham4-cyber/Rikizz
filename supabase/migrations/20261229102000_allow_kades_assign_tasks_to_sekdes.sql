-- Keep the production task-recipient permission change reproducible in source control.
-- Scope is limited to active staff in the same village.
-- Only the village head may assign a task to the village secretary.

create or replace function public.office_list_task_assignees()
returns table(user_id uuid, full_name text, role text)
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  me public.office_staff%rowtype;
begin
  select * into me
  from public.office_staff
  where office_staff.user_id = auth.uid()
    and is_active = true;

  if me.user_id is null then
    raise exception 'Akun petugas tidak aktif.';
  end if;

  if me.scope_type = 'desa' and me.role in ('kepala_desa', 'sekretaris_desa') then
    return query
    select s.user_id, s.full_name, s.role
    from public.office_staff s
    where s.is_active
      and s.scope_type = 'desa'
      and s.village_id = me.village_id
      and (
        s.role in ('operator_desa', 'bendahara_desa', 'kaur_desa', 'kasi_desa',
                   'staf_desa', 'kepala_dusun', 'rt_rw')
        or (me.role = 'kepala_desa' and s.role = 'sekretaris_desa')
      )
    order by s.full_name;

  elsif me.scope_type = 'kecamatan'
    and me.role in ('camat', 'sekretaris_kecamatan') then
    return query
    select s.user_id, s.full_name, s.role
    from public.office_staff s
    where s.is_active
      and s.scope_type = 'kecamatan'
      and s.role in ('sekretaris_kecamatan', 'operator_kecamatan',
                     'staf_kecamatan', 'kepala_seksi_kecamatan')
    order by s.full_name;

  else
    raise exception 'Jabatan tidak memiliki kewenangan membagikan tugas.';
  end if;
end
$function$;

drop policy if exists office_tasks_insert on public.office_tasks;

create policy office_tasks_insert
on public.office_tasks
for insert
to authenticated
with check (
  created_by = (select auth.uid())
  and exists (
    select 1
    from public.office_staff actor
    join public.office_staff target
      on target.user_id = office_tasks.assigned_to
    where actor.user_id = (select auth.uid())
      and actor.is_active
      and target.is_active
      and (
        (
          actor.scope_type = 'kecamatan'
          and actor.role in ('camat', 'sekretaris_kecamatan')
          and target.scope_type = 'kecamatan'
          and target.role in ('sekretaris_kecamatan', 'operator_kecamatan',
                              'staf_kecamatan', 'kepala_seksi_kecamatan')
        )
        or
        (
          actor.scope_type = 'desa'
          and actor.role in ('kepala_desa', 'sekretaris_desa')
          and target.scope_type = 'desa'
          and target.village_id = actor.village_id
          and (
            target.role in ('operator_desa', 'bendahara_desa', 'kaur_desa',
                            'kasi_desa', 'staf_desa', 'kepala_dusun', 'rt_rw')
            or (actor.role = 'kepala_desa' and target.role = 'sekretaris_desa')
          )
        )
      )
  )
);