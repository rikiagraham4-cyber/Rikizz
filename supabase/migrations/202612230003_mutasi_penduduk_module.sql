-- Modul Mutasi Penduduk Desa: dokumen privat, perubahan data, dan pengesahan.
-- Tidak menghapus data mutasi atau penduduk yang sudah ada.

alter table public.office_resident_mutations
  drop constraint if exists office_resident_mutations_mutation_type_check;

alter table public.office_resident_mutations
  add constraint office_resident_mutations_mutation_type_check
  check (mutation_type = any (array[
    'Pindah Masuk','Pindah Keluar','Kelahiran','Kematian','Perubahan Data'
  ]));

alter table public.office_resident_mutations
  add column if not exists family_id uuid references public.office_households(id) on delete restrict,
  add column if not exists birth_date date,
  add column if not exists nik text,
  add column if not exists kk_number text,
  add column if not exists change_field text,
  add column if not exists old_value text,
  add column if not exists new_value text;

alter table public.office_resident_mutations
  add constraint office_resident_mutations_nik_format
    check (nik is null or nik ~ '^[0-9]{16}$'),
  add constraint office_resident_mutations_kk_format
    check (kk_number is null or kk_number ~ '^[0-9]{16}$'),
  add constraint office_resident_mutations_change_field_check
    check (change_field is null or change_field = any (array[
      'full_name','birth_place','birth_date','gender','dusun','address',
      'employment_status','employment_detail','education_status','education_detail',
      'nik','kk_number'
    ])),
  add constraint office_resident_mutations_change_values_length
    check (
      (old_value is null or char_length(old_value) <= 2000)
      and (new_value is null or char_length(new_value) <= 2000)
    );

create table if not exists public.office_resident_mutation_files (
  id uuid primary key default gen_random_uuid(),
  mutation_id uuid not null references public.office_resident_mutations(id) on delete restrict,
  village_id uuid not null references public.office_villages(id) on delete restrict,
  document_type text not null default 'Surat Keterangan'
    check (document_type = any (array['KK','KTP','Surat Keterangan','Dokumen Pendukung','Lainnya'])),
  file_name text not null check (char_length(file_name) between 1 and 255),
  file_path text not null unique,
  mime_type text not null,
  file_size bigint not null check (file_size between 1 and 10485760),
  uploaded_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint office_resident_mutation_files_mime_check check (
    mime_type = any (array[
      'application/pdf','image/jpeg','image/png','image/webp',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ])
  )
);

create index if not exists office_resident_mutation_files_village_mutation_idx
  on public.office_resident_mutation_files (village_id, mutation_id, created_at desc);

alter table public.office_resident_mutation_files enable row level security;
grant select, insert on public.office_resident_mutation_files to authenticated;
revoke all on public.office_resident_mutation_files from anon;

create policy office_resident_mutation_files_read
  on public.office_resident_mutation_files
  for select to authenticated
  using (
    public.office_can_access_village(
      village_id,
      array['operator_desa','sekretaris_desa','kepala_desa']
    )
    and exists (
      select 1 from public.office_resident_mutations m
      where m.id = office_resident_mutation_files.mutation_id
        and m.village_id = office_resident_mutation_files.village_id
    )
  );

create policy office_resident_mutation_files_insert
  on public.office_resident_mutation_files
  for insert to authenticated
  with check (
    uploaded_by = auth.uid()
    and public.office_can_access_village(
      village_id,
      array['operator_desa','sekretaris_desa','kepala_desa']
    )
    and exists (
      select 1
      from public.office_resident_mutations m
      where m.id = office_resident_mutation_files.mutation_id
        and m.village_id = office_resident_mutation_files.village_id
    )
  );

-- Gunakan bucket privat yang sudah ada untuk dokumen KK/KTP.
-- Folder mutasi dipisahkan dengan pola: village_id/mutation_id/uploader_id/file.
drop policy if exists office_mutation_docs_upload_scoped on storage.objects;
create policy office_mutation_docs_upload_scoped
  on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'office-resident-documents'
    and (storage.foldername(name))[1] is not null
    and (storage.foldername(name))[2] is not null
    and (storage.foldername(name))[3] = auth.uid()::text
    and exists (
      select 1
      from public.office_resident_mutations m
      join public.office_staff s
        on s.user_id = auth.uid()
       and s.is_active = true
       and s.scope_type = 'desa'
       and s.village_id = m.village_id
       and s.role = any (array['operator_desa','sekretaris_desa','kepala_desa'])
      where m.id::text = (storage.foldername(name))[2]
        and m.village_id::text = (storage.foldername(name))[1]
    )
  );

drop policy if exists office_mutation_docs_read_scoped on storage.objects;
create policy office_mutation_docs_read_scoped
  on storage.objects
  for select to authenticated
  using (
    bucket_id = 'office-resident-documents'
    and exists (
      select 1
      from public.office_resident_mutation_files f
      join public.office_staff s
        on s.user_id = auth.uid()
       and s.is_active = true
       and s.scope_type = 'desa'
       and s.village_id = f.village_id
       and s.role = any (array['operator_desa','sekretaris_desa','kepala_desa'])
      where f.file_path = objects.name
        and f.village_id::text = (storage.foldername(objects.name))[1]
    )
  );

drop policy if exists office_mutation_docs_delete_own_orphan on storage.objects;
create policy office_mutation_docs_delete_own_orphan
  on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'office-resident-documents'
    and (storage.foldername(name))[3] = auth.uid()::text
    and exists (
      select 1
      from public.office_resident_mutations m
      join public.office_staff s
        on s.user_id = auth.uid()
       and s.is_active = true
       and s.scope_type = 'desa'
       and s.village_id = m.village_id
       and s.role = any (array['operator_desa','sekretaris_desa','kepala_desa'])
      where m.id::text = (storage.foldername(name))[2]
        and m.village_id::text = (storage.foldername(name))[1]
    )
    and not exists (
      select 1 from public.office_resident_mutation_files f
      where f.file_path = objects.name
    )
  );

create or replace function public.office_decide_resident_mutation(
  p_id uuid,
  p_decision text,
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
  v_new_resident_id uuid;
  v_current_value text;
  v_new_date date;
  v_updated integer;
  v_reference text;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if p_decision not in ('Disetujui','Ditolak') then
    raise exception 'Keputusan tidak valid';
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
   and s.role = 'kepala_desa'
   and s.village_id = m.village_id
  where m.id = p_id
    and m.status = 'Diperiksa'
  for update of m;

  if not found then
    raise exception 'Mutasi tidak ditemukan, bukan wilayah tugas, atau belum diperiksa';
  end if;

  if p_decision = 'Disetujui' then
    if nullif(btrim(coalesce(v_mutation.notes,'')), '') is null then
      raise exception 'Alasan mutasi wajib dicatat.';
    end if;

    if nullif(btrim(coalesce(v_mutation.document_reference,'')), '') is null
       and not exists (
         select 1 from public.office_resident_mutation_files f
         where f.mutation_id = p_id
           and f.village_id = v_mutation.village_id
       ) then
      raise exception 'Nomor referensi atau dokumen pendukung wajib tersedia sebelum pengesahan.';
    end if;

    v_reference := coalesce(nullif(btrim(v_mutation.document_reference),''), 'Berkas terlampir');

    if v_mutation.mutation_type in ('Pindah Keluar','Kematian') then
      if v_mutation.resident_id is null then
        raise exception 'Pilih data penduduk yang sudah terdaftar.';
      end if;

      update public.office_residents
         set status = case when v_mutation.mutation_type = 'Kematian' then 'Meninggal' else 'Pindah' end,
             archived_at = now(),
             archived_by = v_uid,
             archive_reason = case
               when v_mutation.mutation_type = 'Kematian'
                 then 'Disahkan melalui mutasi kematian. Referensi: ' || v_reference
               else 'Disahkan melalui mutasi pindah keluar. Referensi: ' || v_reference
             end,
             updated_at = now()
       where id = v_mutation.resident_id
         and village_id = v_mutation.village_id
         and status = 'Aktif'
         and archived_at is null;

      get diagnostics v_updated = row_count;
      if v_updated <> 1 then
        raise exception 'Penduduk tidak ditemukan, sudah tidak aktif, atau sudah pernah dimutasi.';
      end if;

    elsif v_mutation.mutation_type in ('Pindah Masuk','Kelahiran') then
      if v_mutation.mutation_type = 'Kelahiran' and v_mutation.birth_date is null then
        raise exception 'Tanggal lahir wajib diisi untuk pencatatan kelahiran.';
      end if;

      if v_mutation.family_id is not null and not exists (
        select 1 from public.office_households h
        where h.id = v_mutation.family_id
          and h.village_id = v_mutation.village_id
      ) then
        raise exception 'Kartu keluarga tujuan tidak ditemukan pada desa ini.';
      end if;

      insert into public.office_residents (
        village_id, family_id, full_name, birth_place, birth_date,
        gender, dusun, address, status
      ) values (
        v_mutation.village_id, v_mutation.family_id, v_mutation.resident_name,
        v_mutation.birth_place, v_mutation.birth_date, v_mutation.gender,
        coalesce(v_mutation.destination_dusun, v_mutation.origin_dusun),
        v_mutation.destination_address, 'Aktif'
      )
      returning id into v_new_resident_id;

      if nullif(btrim(coalesce(v_mutation.nik,'')), '') is not null
         or nullif(btrim(coalesce(v_mutation.kk_number,'')), '') is not null then
        insert into public.office_resident_identity (
          resident_id, village_id, nik, kk_number
        ) values (
          v_new_resident_id, v_mutation.village_id,
          nullif(btrim(v_mutation.nik), ''),
          nullif(btrim(v_mutation.kk_number), '')
        );
      end if;

      update public.office_resident_mutations
         set resident_id = v_new_resident_id
       where id = p_id;

    elsif v_mutation.mutation_type = 'Perubahan Data' then
      if v_mutation.resident_id is null then
        raise exception 'Pilih penduduk yang datanya akan diubah.';
      end if;
      if nullif(btrim(coalesce(v_mutation.change_field,'')), '') is null
         or nullif(btrim(coalesce(v_mutation.new_value,'')), '') is null then
        raise exception 'Kolom dan nilai data baru wajib diisi.';
      end if;

      select case v_mutation.change_field
        when 'full_name' then r.full_name
        when 'birth_place' then r.birth_place
        when 'birth_date' then r.birth_date::text
        when 'gender' then r.gender
        when 'dusun' then r.dusun
        when 'address' then r.address
        when 'employment_status' then r.employment_status
        when 'employment_detail' then r.employment_detail
        when 'education_status' then r.education_status
        when 'education_detail' then r.education_detail
        when 'nik' then i.nik
        when 'kk_number' then i.kk_number
        else null
      end
      into v_current_value
      from public.office_residents r
      left join public.office_resident_identity i
        on i.resident_id = r.id
       and i.village_id = r.village_id
      where r.id = v_mutation.resident_id
        and r.village_id = v_mutation.village_id
        and r.status = 'Aktif'
        and r.archived_at is null;

      if not found then
        raise exception 'Penduduk tidak ditemukan atau tidak aktif.';
      end if;

      if coalesce(v_current_value,'') <> coalesce(v_mutation.old_value,'') then
        raise exception 'Data lama sudah berubah. Muat ulang dan ajukan perubahan kembali.';
      end if;

      if v_mutation.change_field = 'full_name' then
        update public.office_residents set full_name = btrim(v_mutation.new_value), updated_at = now()
         where id = v_mutation.resident_id and village_id = v_mutation.village_id;
      elsif v_mutation.change_field = 'birth_place' then
        update public.office_residents set birth_place = nullif(btrim(v_mutation.new_value),''), updated_at = now()
         where id = v_mutation.resident_id and village_id = v_mutation.village_id;
      elsif v_mutation.change_field = 'birth_date' then
        begin
          v_new_date := btrim(v_mutation.new_value)::date;
        exception when others then
          raise exception 'Tanggal lahir baru tidak valid.';
        end;
        update public.office_residents set birth_date = v_new_date, updated_at = now()
         where id = v_mutation.resident_id and village_id = v_mutation.village_id;
      elsif v_mutation.change_field = 'gender' then
        if btrim(v_mutation.new_value) not in ('L','P') then
          raise exception 'Jenis kelamin harus L atau P.';
        end if;
        update public.office_residents set gender = btrim(v_mutation.new_value), updated_at = now()
         where id = v_mutation.resident_id and village_id = v_mutation.village_id;
      elsif v_mutation.change_field = 'dusun' then
        update public.office_residents set dusun = nullif(btrim(v_mutation.new_value),''), updated_at = now()
         where id = v_mutation.resident_id and village_id = v_mutation.village_id;
      elsif v_mutation.change_field = 'address' then
        update public.office_residents set address = nullif(btrim(v_mutation.new_value),''), updated_at = now()
         where id = v_mutation.resident_id and village_id = v_mutation.village_id;
      elsif v_mutation.change_field = 'employment_status' then
        update public.office_residents set employment_status = btrim(v_mutation.new_value), updated_at = now()
         where id = v_mutation.resident_id and village_id = v_mutation.village_id;
      elsif v_mutation.change_field = 'employment_detail' then
        update public.office_residents set employment_detail = nullif(btrim(v_mutation.new_value),''), updated_at = now()
         where id = v_mutation.resident_id and village_id = v_mutation.village_id;
      elsif v_mutation.change_field = 'education_status' then
        update public.office_residents set education_status = btrim(v_mutation.new_value), updated_at = now()
         where id = v_mutation.resident_id and village_id = v_mutation.village_id;
      elsif v_mutation.change_field = 'education_detail' then
        update public.office_residents set education_detail = nullif(btrim(v_mutation.new_value),''), updated_at = now()
         where id = v_mutation.resident_id and village_id = v_mutation.village_id;
      elsif v_mutation.change_field = 'nik' then
        if btrim(v_mutation.new_value) !~ '^[0-9]{16}$' then
          raise exception 'NIK baru harus terdiri dari 16 angka.';
        end if;
        insert into public.office_resident_identity (resident_id,village_id,nik)
        values (v_mutation.resident_id,v_mutation.village_id,btrim(v_mutation.new_value))
        on conflict (resident_id) do update set nik = excluded.nik, updated_at = now();
      elsif v_mutation.change_field = 'kk_number' then
        if btrim(v_mutation.new_value) !~ '^[0-9]{16}$' then
          raise exception 'Nomor KK baru harus terdiri dari 16 angka.';
        end if;
        insert into public.office_resident_identity (resident_id,village_id,kk_number)
        values (v_mutation.resident_id,v_mutation.village_id,btrim(v_mutation.new_value))
        on conflict (resident_id) do update set kk_number = excluded.kk_number, updated_at = now();
      end if;
    end if;
  end if;

  update public.office_resident_mutations
     set status = case when p_decision = 'Disetujui' then 'Selesai' else 'Ditolak' end,
         decided_by = v_uid,
         decided_at = now(),
         decision_note = p_note,
         completed_by = case when p_decision = 'Disetujui' then v_uid else null end,
         completed_at = case when p_decision = 'Disetujui' then now() else null end,
         updated_at = now()
   where id = p_id;

  insert into public.office_resident_mutation_events (
    mutation_id, village_id, event_type, actor_user_id, note
  ) values (
    p_id, v_mutation.village_id, p_decision, v_uid, p_note
  );

  if p_decision = 'Disetujui' then
    insert into public.office_resident_mutation_events (
      mutation_id, village_id, event_type, actor_user_id, note
    ) values (
      p_id, v_mutation.village_id, 'Selesai', v_uid,
      case
        when v_mutation.mutation_type = 'Kematian' then 'Status penduduk menjadi Meninggal; data diarsipkan.'
        when v_mutation.mutation_type = 'Pindah Keluar' then 'Status penduduk menjadi Pindah; data diarsipkan.'
        when v_mutation.mutation_type = 'Pindah Masuk' then 'Penduduk baru ditambahkan ke data induk desa.'
        when v_mutation.mutation_type = 'Kelahiran' then 'Data kelahiran ditambahkan ke data induk desa.'
        when v_mutation.mutation_type = 'Perubahan Data' then 'Perubahan data penduduk diterapkan dan riwayat lama dipertahankan.'
        else 'Mutasi diselesaikan.'
      end
    );
  end if;

  return p_id;
end;
$$;

revoke all on function public.office_decide_resident_mutation(uuid,text,text) from public, anon;
grant execute on function public.office_decide_resident_mutation(uuid,text,text) to authenticated;
