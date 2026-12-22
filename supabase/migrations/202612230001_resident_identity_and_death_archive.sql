create table public.office_resident_identity (
  resident_id uuid primary key references public.office_residents(id) on delete restrict,
  village_id uuid not null references public.office_villages(id) on delete restrict,
  nik text,
  kk_number text,
  validation_status text not null default 'Belum Diverifikasi'
    check (validation_status in ('Belum Diverifikasi','Menunggu Konfirmasi','Dikonfirmasi Manual','Perlu Perbaikan')),
  validation_institution text
    check (validation_institution is null or validation_institution in ('Dukcapil','Kecamatan Menui Kepulauan')),
  validation_reference text,
  validation_note text,
  validated_by uuid references auth.users(id) on delete set null,
  validated_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint office_resident_identity_nik_format check (nik is null or nik ~ '^[0-9]{16}$'),
  constraint office_resident_identity_kk_format check (kk_number is null or kk_number ~ '^[0-9]{16}$'),
  constraint office_resident_identity_reference_length check (validation_reference is null or char_length(validation_reference) <= 180),
  constraint office_resident_identity_note_length check (validation_note is null or char_length(validation_note) <= 2000)
);

create unique index office_resident_identity_nik_unique
  on public.office_resident_identity (nik) where nik is not null;
create index office_resident_identity_village_kk_idx
  on public.office_resident_identity (village_id, kk_number) where kk_number is not null;

alter table public.office_resident_identity enable row level security;
grant select, insert, update on public.office_resident_identity to authenticated;
revoke all on public.office_resident_identity from anon;

create policy office_resident_identity_read
  on public.office_resident_identity for select to authenticated
  using (public.office_can_access_village(village_id, array['operator_desa','sekretaris_desa','kepala_desa']));

create policy office_resident_identity_insert
  on public.office_resident_identity for insert to authenticated
  with check (public.office_can_access_village(village_id, array['operator_desa','sekretaris_desa','kepala_desa']));

create policy office_resident_identity_update
  on public.office_resident_identity for update to authenticated
  using (public.office_can_access_village(village_id, array['operator_desa','sekretaris_desa','kepala_desa']))
  with check (public.office_can_access_village(village_id, array['operator_desa','sekretaris_desa','kepala_desa']));

create or replace function private.office_normalize_resident_identity()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_exists boolean;
begin
  new.nik := nullif(regexp_replace(coalesce(new.nik, ''), '[^0-9]', '', 'g'), '');
  new.kk_number := nullif(regexp_replace(coalesce(new.kk_number, ''), '[^0-9]', '', 'g'), '');
  if new.nik is not null and length(new.nik) <> 16 then
    raise exception 'NIK harus terdiri dari 16 angka.';
  end if;
  if new.kk_number is not null and length(new.kk_number) <> 16 then
    raise exception 'Nomor KK harus terdiri dari 16 angka.';
  end if;
  select exists (
    select 1 from public.office_residents r
    where r.id = new.resident_id and r.village_id = new.village_id
  ) into v_exists;
  if not v_exists then
    raise exception 'Data penduduk tidak ditemukan pada desa penugasan.';
  end if;
  new.updated_at := now();
  if new.validation_status = 'Dikonfirmasi Manual' then
    if nullif(btrim(coalesce(new.validation_institution,'')), '') is null
       or nullif(btrim(coalesce(new.validation_reference,'')), '') is null
       or new.validated_by is null or new.validated_at is null then
      raise exception 'Konfirmasi manual wajib mencatat instansi, nomor referensi, petugas, dan tanggal.';
    end if;
  end if;
  return new;
end;
$$;

create trigger office_resident_identity_normalize
before insert or update on public.office_resident_identity
for each row execute function private.office_normalize_resident_identity();

revoke all on function private.office_normalize_resident_identity() from public, anon, authenticated;

alter table public.office_residents
  add column archived_at timestamptz,
  add column archived_by uuid references auth.users(id) on delete set null,
  add column archive_reason text;

create or replace function public.office_create_resident_with_identity(
  p_village_id uuid,
  p_family_id uuid,
  p_full_name text,
  p_birth_place text default null,
  p_birth_date date default null,
  p_gender text default null,
  p_dusun text default null,
  p_address text default null,
  p_nik text default null,
  p_kk_number text default null
)
returns uuid
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_resident_id uuid;
begin
  if nullif(btrim(coalesce(p_full_name,'')), '') is null then
    raise exception 'Nama lengkap wajib diisi.';
  end if;
  insert into public.office_residents
    (village_id,family_id,full_name,birth_place,birth_date,gender,dusun,address)
  values
    (p_village_id,p_family_id,nullif(btrim(p_full_name),''),nullif(btrim(p_birth_place),''),p_birth_date,
     nullif(btrim(p_gender),''),nullif(btrim(p_dusun),''),nullif(btrim(p_address),''))
  returning id into v_resident_id;

  if nullif(btrim(coalesce(p_nik,'')), '') is not null
     or nullif(btrim(coalesce(p_kk_number,'')), '') is not null then
    insert into public.office_resident_identity
      (resident_id,village_id,nik,kk_number)
    values
      (v_resident_id,p_village_id,p_nik,p_kk_number);
  end if;
  return v_resident_id;
end;
$$;
revoke all on function public.office_create_resident_with_identity(uuid,uuid,text,text,date,text,text,text,text,text) from public, anon;
grant execute on function public.office_create_resident_with_identity(uuid,uuid,text,text,date,text,text,text,text,text) to authenticated;

create or replace function public.office_decide_resident_mutation(p_id uuid, p_decision text, p_note text default null)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_village uuid;
  v_resident_id uuid;
  v_mutation_type text;
  v_document_reference text;
  v_final_status text;
  v_updated integer;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if p_decision not in ('Disetujui','Ditolak') then raise exception 'Keputusan tidak valid'; end if;
  if p_note is not null and char_length(p_note) > 2000 then raise exception 'Catatan terlalu panjang'; end if;
  if not exists (
    select 1 from public.office_staff s
    where s.user_id = v_uid and s.is_active and s.role = 'kepala_desa'
  ) then raise exception 'Hanya Kepala Desa aktif yang dapat mengesahkan mutasi'; end if;

  select m.village_id,m.resident_id,m.mutation_type,m.document_reference
    into v_village,v_resident_id,v_mutation_type,v_document_reference
  from public.office_resident_mutations m
  join public.office_staff s on s.user_id=v_uid and s.is_active
    and s.role='kepala_desa' and s.village_id=m.village_id
  where m.id=p_id and m.status='Diperiksa'
  for update of m;

  if v_village is null then
    raise exception 'Mutasi tidak ditemukan, bukan wilayah tugas, atau belum diperiksa';
  end if;

  if v_mutation_type='Kematian' and p_decision='Disetujui' then
    if v_resident_id is null then
      raise exception 'Pilih data penduduk yang akan diarsipkan; jangan hanya mengetik nama.';
    end if;
    if nullif(btrim(coalesce(v_document_reference,'')), '') is null then
      raise exception 'Nomor dokumen kematian wajib dicatat sebelum pengesahan.';
    end if;
  end if;

  v_final_status := case when v_mutation_type='Kematian' and p_decision='Disetujui'
    then 'Selesai' else p_decision end;

  update public.office_resident_mutations
     set status=v_final_status, decided_by=v_uid, decided_at=now(),
         decision_note=p_note, updated_at=now()
   where id=p_id and status='Diperiksa';

  if v_mutation_type='Kematian' and p_decision='Disetujui' then
    update public.office_residents
       set status='Meninggal', archived_at=now(), archived_by=v_uid,
           archive_reason='Disahkan melalui mutasi kematian. Referensi dokumen: '||v_document_reference,
           updated_at=now()
     where id=v_resident_id and village_id=v_village and status <> 'Meninggal';
    get diagnostics v_updated = row_count;
    if v_updated <> 1 then
      raise exception 'Data penduduk tidak ditemukan pada desa ini atau sudah berstatus meninggal.';
    end if;
  end if;

  insert into public.office_resident_mutation_events
    (mutation_id,village_id,event_type,actor_user_id,note)
  values (p_id,v_village,p_decision,v_uid,p_note);

  if v_mutation_type='Kematian' and p_decision='Disetujui' then
    insert into public.office_resident_mutation_events
      (mutation_id,village_id,event_type,actor_user_id,note)
    values
      (p_id,v_village,'Selesai',v_uid,
       'Data induk penduduk diubah menjadi Meninggal dan diarsipkan. Referensi dokumen: '||v_document_reference);
  end if;
  return p_id;
end;
$$;
