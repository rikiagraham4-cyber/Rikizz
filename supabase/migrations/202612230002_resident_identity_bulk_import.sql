create index if not exists office_residents_archived_by_idx
  on public.office_residents (archived_by) where archived_by is not null;

create or replace function public.office_import_residents_with_identity(
  p_village_id uuid,
  p_rows jsonb
)
returns integer
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_row record;
  v_inserted integer := 0;
begin
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' then
    raise exception 'Data impor harus berupa daftar baris.';
  end if;
  if jsonb_array_length(p_rows) < 1 or jsonb_array_length(p_rows) > 100 then
    raise exception 'Setiap proses impor harus berisi 1 sampai 100 baris.';
  end if;

  for v_row in
    select * from jsonb_to_recordset(p_rows) as x(
      family_id uuid,
      full_name text,
      birth_place text,
      birth_date date,
      gender text,
      dusun text,
      address text,
      nik text,
      kk_number text
    )
  loop
    perform public.office_create_resident_with_identity(
      p_village_id,v_row.family_id,v_row.full_name,v_row.birth_place,
      v_row.birth_date,v_row.gender,v_row.dusun,v_row.address,
      v_row.nik,v_row.kk_number
    );
    v_inserted := v_inserted + 1;
  end loop;
  return v_inserted;
end;
$$;
revoke all on function public.office_import_residents_with_identity(uuid,jsonb) from public, anon;
grant execute on function public.office_import_residents_with_identity(uuid,jsonb) to authenticated;
revoke all on function public.office_decide_resident_mutation(uuid,text,text) from public, anon;
grant execute on function public.office_decide_resident_mutation(uuid,text,text) to authenticated;
