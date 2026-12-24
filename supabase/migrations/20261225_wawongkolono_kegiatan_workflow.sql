-- Menui Digital: workflow kegiatan Pemerintahan Desa Wawongkolono.
-- Idempotent schema changes; existing office_activities rows are preserved.
alter table public.office_activities
  add column if not exists purpose text,
  add column if not exists pic_name text,
  add column if not exists target_date date,
  add column if not exists progress_note text,
  add column if not exists review_note text,
  add column if not exists approved_by uuid references auth.users(id),
  add column if not exists approved_at timestamptz,
  add column if not exists completed_at timestamptz,
  add column if not exists updated_by uuid references auth.users(id),
  add column if not exists updated_at timestamptz not null default now();

do $$
begin
  if not exists (select 1 from pg_constraint where conname='office_activities_progress_range') then
    alter table public.office_activities add constraint office_activities_progress_range check (progress is null or (progress >= 0 and progress <= 100));
  end if;
end $$;

create index if not exists office_activities_village_status_date_idx
  on public.office_activities (village_id, status, activity_date desc);

create table if not exists public.office_activity_evidence (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.office_activities(id) on delete cascade,
  village_id uuid not null references public.office_villages(id),
  caption text not null check (char_length(btrim(caption)) between 2 and 500),
  file_path text not null unique,
  file_name text not null check (char_length(file_name) between 1 and 255),
  mime_type text not null check (mime_type in ('image/jpeg','image/png','image/webp','application/pdf')),
  file_size_bytes bigint not null check (file_size_bytes between 1 and 10485760),
  uploaded_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
alter table public.office_activity_evidence enable row level security;

drop policy if exists office_activity_evidence_read_scope on public.office_activity_evidence;
create policy office_activity_evidence_read_scope on public.office_activity_evidence
for select to authenticated
using (office_can_access_village(village_id, ARRAY['camat','sekretaris_kecamatan','kepala_desa','sekretaris_desa','operator_desa','bpd','kepala_dusun','kaur_desa','kasi_desa','staf_desa','rt_rw']));

drop policy if exists office_activity_evidence_insert_scope on public.office_activity_evidence;
create policy office_activity_evidence_insert_scope on public.office_activity_evidence
for insert to authenticated
with check (
  uploaded_by=(select auth.uid())
  and office_can_access_village(village_id, ARRAY['kepala_desa','sekretaris_desa','operator_desa','kaur_desa','kasi_desa'])
  and exists (select 1 from public.office_activities a where a.id=activity_id and a.village_id=office_activity_evidence.village_id)
);

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('office-activity-evidence','office-activity-evidence',false,10485760,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set public=false,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists office_activity_evidence_storage_read on storage.objects;
create policy office_activity_evidence_storage_read
on storage.objects for select to authenticated
using (
  bucket_id='office-activity-evidence'
  and exists (
    select 1 from public.office_activity_evidence e
    join public.office_staff s on s.user_id=(select auth.uid()) and s.is_active=true
    where e.file_path=objects.name
      and (
        (s.scope_type='kecamatan' and s.role in ('camat','sekretaris_kecamatan','operator_kecamatan','staf_kecamatan','kepala_seksi_kecamatan'))
        or
        (s.scope_type='desa' and s.village_id=e.village_id and s.role in ('kepala_desa','sekretaris_desa','operator_desa','bendahara_desa','bpd','kepala_dusun','kaur_desa','kasi_desa','staf_desa','rt_rw'))
      )
  )
);
drop policy if exists office_activity_evidence_storage_insert on storage.objects;
create policy office_activity_evidence_storage_insert on storage.objects
for insert to authenticated
with check (
  bucket_id='office-activity-evidence'
  and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
  and (storage.foldername(name))[2] ~* '^[0-9a-f-]{36}$'
  and (storage.foldername(name))[3]=(select auth.uid())::text
  and exists (
    select 1 from public.office_activities a
    join public.office_staff s on s.user_id=(select auth.uid()) and s.is_active=true
    where a.id=((storage.foldername(name))[2])::uuid
      and a.village_id=((storage.foldername(name))[1])::uuid
      and s.scope_type='desa' and s.village_id=a.village_id
      and s.role in ('kepala_desa','sekretaris_desa','operator_desa','kaur_desa','kasi_desa')
  )
);

-- Restrict workflow transitions by active village staff role.
create or replace function public.office_guard_activity_workflow_update()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_role text;
  v_uid uuid := (select auth.uid());
begin
  select s.role into v_role
  from public.office_staff s
  where s.user_id=v_uid and s.is_active=true and s.scope_type='desa'
    and s.village_id=old.village_id
  limit 1;
  if v_role is null then raise exception 'Akun aktif pada desa ini tidak ditemukan.'; end if;
  if new.updated_by is distinct from v_uid then raise exception 'Identitas pembaru tidak sesuai sesi login.'; end if;

  if v_role='sekretaris_desa' and old.status='Menunggu Pemeriksaan'
     and new.status in ('Menunggu Persetujuan','Perlu Perbaikan') then
    if (to_jsonb(new)-array['status','review_note','updated_by','updated_at']) is distinct from
       (to_jsonb(old)-array['status','review_note','updated_by','updated_at']) then
      raise exception 'Sekretaris Desa hanya dapat mengubah hasil pemeriksaan dan status pemeriksaan.';
    end if;
    return new;
  end if;

  if v_role='kepala_desa' and old.status='Menunggu Persetujuan'
     and new.status in ('Disetujui','Ditolak') then
    if new.status='Disetujui' and new.approved_by is distinct from v_uid then
      raise exception 'Persetujuan harus dicatat atas akun Kepala Desa yang sedang login.';
    end if;
    if (to_jsonb(new)-array['status','review_note','approved_by','approved_at','updated_by','updated_at']) is distinct from
       (to_jsonb(old)-array['status','review_note','approved_by','approved_at','updated_by','updated_at']) then
      raise exception 'Kepala Desa hanya dapat memberikan keputusan persetujuan pada tahap ini.';
    end if;
    return new;
  end if;

  if v_role='kepala_desa' and old.status='Menunggu Evaluasi'
     and new.status in ('Selesai','Perlu Tindak Lanjut') then
    if (to_jsonb(new)-array['status','review_note','completed_at','progress','updated_by','updated_at']) is distinct from
       (to_jsonb(old)-array['status','review_note','completed_at','progress','updated_by','updated_at']) then
      raise exception 'Kepala Desa hanya dapat mencatat hasil evaluasi dan penutupan kegiatan.';
    end if;
    return new;
  end if;

  if v_role in ('kepala_desa','sekretaris_desa','operator_desa','kaur_desa','kasi_desa')
     and old.status in ('Disetujui','Berjalan','Perlu Tindak Lanjut')
     and new.status in ('Berjalan','Menunggu Evaluasi') then
    if (to_jsonb(new)-array['status','progress','progress_note','updated_by','updated_at']) is distinct from
       (to_jsonb(old)-array['status','progress','progress_note','updated_by','updated_at']) then
      raise exception 'Pelaksana hanya dapat memperbarui progres dan catatan perkembangan.';
    end if;
    return new;
  end if;

  if v_role='operator_desa' and old.status='Perlu Perbaikan' and new.status='Menunggu Pemeriksaan' then
    if (to_jsonb(new)-array['status','progress_note','updated_by','updated_at']) is distinct from
       (to_jsonb(old)-array['status','progress_note','updated_by','updated_at']) then
      raise exception 'Operator hanya dapat mengirim ulang catatan perbaikan pada tahap ini.';
    end if;
    return new;
  end if;
  raise exception 'Perubahan status kegiatan tidak diizinkan untuk jabatan atau tahap ini.';
end;
$$;
drop trigger if exists office_activities_workflow_guard on public.office_activities;
create trigger office_activities_workflow_guard
before update on public.office_activities
for each row execute function public.office_guard_activity_workflow_update();
