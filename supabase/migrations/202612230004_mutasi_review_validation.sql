-- Validasi tahap pemeriksaan Mutasi Penduduk sebelum diteruskan ke Kepala Desa.
create or replace function public.office_review_resident_mutation(
  p_id uuid,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_mutation public.office_resident_mutations%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if p_note is not null and char_length(p_note) > 2000 then
    raise exception 'Catatan terlalu panjang';
  end if;

  select m.*
    into v_mutation
  from public.office_resident_mutations m
  join public.office_staff s
    on s.user_id = v_uid
   and s.is_active = true
   and s.role = 'sekretaris_desa'
   and s.village_id = m.village_id
  where m.id = p_id
    and m.status = 'Diajukan'
  for update of m;

  if not found then
    raise exception 'Mutasi tidak ditemukan, bukan wilayah tugas, atau status tidak sesuai';
  end if;

  if nullif(btrim(coalesce(v_mutation.notes,'')), '') is null then
    raise exception 'Alasan mutasi belum dicatat oleh Operator.';
  end if;

  if nullif(btrim(coalesce(v_mutation.document_reference,'')), '') is null
     and not exists (
       select 1 from public.office_resident_mutation_files f
       where f.mutation_id = p_id and f.village_id = v_mutation.village_id
     ) then
    raise exception 'Nomor referensi atau dokumen pendukung belum tersedia.';
  end if;

  if v_mutation.mutation_type in ('Pindah Keluar','Kematian','Perubahan Data') then
    if v_mutation.resident_id is null or not exists (
      select 1 from public.office_residents r
      where r.id = v_mutation.resident_id
        and r.village_id = v_mutation.village_id
        and r.status = 'Aktif'
        and r.archived_at is null
    ) then
      raise exception 'Data penduduk aktif yang akan dimutasi tidak ditemukan.';
    end if;
  end if;

  if v_mutation.mutation_type = 'Perubahan Data' then
    if nullif(btrim(coalesce(v_mutation.change_field,'')), '') is null
       or nullif(btrim(coalesce(v_mutation.new_value,'')), '') is null then
      raise exception 'Kolom perubahan dan data baru wajib diisi.';
    end if;
    if v_mutation.change_field in ('nik','kk_number')
       and btrim(v_mutation.new_value) !~ '^[0-9]{16}$' then
      raise exception 'NIK atau nomor KK baru harus terdiri dari 16 angka.';
    end if;
  end if;

  if v_mutation.mutation_type = 'Pindah Masuk'
     and nullif(btrim(coalesce(v_mutation.origin_village,'')), '') is null then
    raise exception 'Wilayah asal penduduk masuk wajib dicatat.';
  end if;

  if v_mutation.mutation_type = 'Kelahiran' and v_mutation.birth_date is null then
    raise exception 'Tanggal lahir wajib diisi untuk pencatatan kelahiran.';
  end if;

  if v_mutation.mutation_type in ('Pindah Masuk','Kelahiran') then
    if v_mutation.family_id is not null and not exists (
      select 1 from public.office_households h
      where h.id = v_mutation.family_id
        and h.village_id = v_mutation.village_id
    ) then
      raise exception 'Kartu keluarga tujuan tidak ditemukan pada desa ini.';
    end if;
    if v_mutation.family_id is not null
       and nullif(btrim(coalesce(v_mutation.kk_number,'')), '') is not null
       and not exists (
         select 1 from public.office_households h
         where h.id = v_mutation.family_id
           and h.village_id = v_mutation.village_id
           and h.kk_number = v_mutation.kk_number
       ) then
      raise exception 'Nomor KK tidak cocok dengan kartu keluarga yang dipilih.';
    end if;
    if nullif(btrim(coalesce(v_mutation.nik,'')), '') is not null
       and exists (
         select 1 from public.office_resident_identity i
         where i.nik = v_mutation.nik
       ) then
      raise exception 'NIK sudah tercatat pada data penduduk lain.';
    end if;
  end if;

  update public.office_resident_mutations
     set status = 'Diperiksa',
         reviewed_by = v_uid,
         reviewed_at = now(),
         review_note = p_note,
         updated_at = now()
   where id = p_id
     and status = 'Diajukan';

  insert into public.office_resident_mutation_events (
    mutation_id, village_id, event_type, actor_user_id, note
  ) values (
    p_id, v_mutation.village_id, 'Diperiksa', v_uid, p_note
  );

  return p_id;
end;
$$;

revoke all on function public.office_review_resident_mutation(uuid,text) from public, anon;
grant execute on function public.office_review_resident_mutation(uuid,text) to authenticated;
