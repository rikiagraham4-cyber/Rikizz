-- Program oversight follow-ups and field inspection records.
-- All writes are append-only except the creation of a follow-up assignment.
alter table public.office_village_programs
  add constraint office_village_programs_id_village_unique unique (id, village_id);

create table public.office_village_program_followups (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.office_village_programs(id) on delete restrict,
  village_id uuid not null references public.office_villages(id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 5 and 180),
  instruction text not null check (char_length(btrim(instruction)) between 5 and 3000),
  assigned_to uuid not null references public.office_staff(user_id) on delete restrict,
  due_date date,
  priority text not null default 'Normal' check (priority in ('Rendah','Normal','Tinggi','Mendesak')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint office_program_followups_program_village_fk
    foreign key (program_id, village_id)
    references public.office_village_programs(id, village_id) on delete restrict,
  constraint office_program_followups_id_scope_unique unique (id, program_id, village_id)
);

create table public.office_village_program_followup_updates (
  id uuid primary key default gen_random_uuid(),
  followup_id uuid not null,
  program_id uuid not null,
  village_id uuid not null references public.office_villages(id) on delete restrict,
  status text not null check (status in ('Mulai','Progres','Menunggu Pemeriksaan','Selesai','Kendala')),
  note text not null check (char_length(btrim(note)) between 3 and 3000),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint office_program_followup_updates_followup_scope_fk
    foreign key (followup_id, program_id, village_id)
    references public.office_village_program_followups(id, program_id, village_id) on delete restrict
);

create table public.office_village_program_inspections (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.office_village_programs(id) on delete restrict,
  village_id uuid not null references public.office_villages(id) on delete restrict,
  inspection_type text not null default 'Pemeriksaan'
    check (inspection_type in ('Pemeriksaan','Kunjungan Lapangan','Verifikasi')),
  inspected_at timestamptz not null default now(),
  location_name text check (location_name is null or char_length(location_name) <= 240),
  latitude numeric(10,7) check (latitude is null or latitude between -90 and 90),
  longitude numeric(10,7) check (longitude is null or longitude between -180 and 180),
  gps_accuracy_m numeric(9,2) check (gps_accuracy_m is null or gps_accuracy_m >= 0),
  findings text not null check (char_length(btrim(findings)) between 3 and 3000),
  recommendation text check (recommendation is null or char_length(recommendation) <= 3000),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint office_program_inspections_program_village_fk
    foreign key (program_id, village_id)
    references public.office_village_programs(id, village_id) on delete restrict
);

alter table public.office_village_program_evidence
  add column inspection_id uuid
  references public.office_village_program_inspections(id) on delete set null;

create index office_program_followups_village_program_idx
  on public.office_village_program_followups(village_id, program_id, created_at desc);
create index office_program_followups_assignee_idx
  on public.office_village_program_followups(assigned_to, due_date);
create index office_program_followup_updates_scope_idx
  on public.office_village_program_followup_updates(village_id, program_id, created_at desc);
create index office_program_inspections_scope_idx
  on public.office_village_program_inspections(village_id, program_id, inspected_at desc);
create index office_program_evidence_inspection_idx
  on public.office_village_program_evidence(inspection_id) where inspection_id is not null;

alter table public.office_village_program_followups enable row level security;
alter table public.office_village_program_followup_updates enable row level security;
alter table public.office_village_program_inspections enable row level security;

grant select, insert on public.office_village_program_followups to authenticated;
grant select, insert on public.office_village_program_followup_updates to authenticated;
grant select, insert on public.office_village_program_inspections to authenticated;

create policy office_program_followups_select_village_scope
on public.office_village_program_followups for select to authenticated
using (exists (select 1 from public.office_staff s where s.user_id=(select auth.uid()) and s.is_active=true
 and ((s.scope_type='desa' and s.village_id=office_village_program_followups.village_id
 and s.role=any(array['kepala_desa','sekretaris_desa','operator_desa','bendahara_desa','bpd','kaur_desa','kasi_desa','staf_desa','kepala_dusun']))
 or (s.scope_type='kecamatan' and s.role in ('camat','sekretaris_kecamatan'))
 or office_village_program_followups.assigned_to=s.user_id)));

create policy office_program_followups_insert_kades
on public.office_village_program_followups for insert to authenticated
with check (created_by=(select auth.uid()) and exists (
 select 1 from public.office_staff s join public.office_staff a on a.user_id=office_village_program_followups.assigned_to
 where s.user_id=(select auth.uid()) and s.is_active=true and s.scope_type='desa' and s.role='kepala_desa'
 and s.village_id=office_village_program_followups.village_id
 and a.is_active=true and a.scope_type='desa' and a.village_id=s.village_id
 and a.role=any(array['sekretaris_desa','operator_desa','bendahara_desa','kaur_desa','kasi_desa','staf_desa','kepala_dusun'])
));

create policy office_program_followup_updates_select_village_scope
on public.office_village_program_followup_updates for select to authenticated
using (exists (select 1 from public.office_staff s where s.user_id=(select auth.uid()) and s.is_active=true
 and ((s.scope_type='desa' and s.village_id=office_village_program_followup_updates.village_id
 and s.role=any(array['kepala_desa','sekretaris_desa','operator_desa','bendahara_desa','bpd','kaur_desa','kasi_desa','staf_desa','kepala_dusun']))
 or (s.scope_type='kecamatan' and s.role in ('camat','sekretaris_kecamatan')))));

create policy office_program_followup_updates_insert_assignee
on public.office_village_program_followup_updates for insert to authenticated
with check (created_by=(select auth.uid()) and exists (
 select 1 from public.office_village_program_followups f join public.office_staff s on s.user_id=(select auth.uid())
 where f.id=office_village_program_followup_updates.followup_id
 and f.program_id=office_village_program_followup_updates.program_id
 and f.village_id=office_village_program_followup_updates.village_id
 and f.assigned_to=(select auth.uid()) and s.is_active=true and s.scope_type='desa' and s.village_id=f.village_id
));

create policy office_program_inspections_select_village_scope
on public.office_village_program_inspections for select to authenticated
using (exists (select 1 from public.office_staff s where s.user_id=(select auth.uid()) and s.is_active=true
 and ((s.scope_type='desa' and s.village_id=office_village_program_inspections.village_id
 and s.role=any(array['kepala_desa','sekretaris_desa','operator_desa','bendahara_desa','bpd','kaur_desa','kasi_desa','staf_desa','kepala_dusun']))
 or (s.scope_type='kecamatan' and s.role in ('camat','sekretaris_kecamatan')))));

create policy office_program_inspections_insert_kades
on public.office_village_program_inspections for insert to authenticated
with check (created_by=(select auth.uid()) and exists (
 select 1 from public.office_staff s where s.user_id=(select auth.uid()) and s.is_active=true
 and s.scope_type='desa' and s.role='kepala_desa' and s.village_id=office_village_program_inspections.village_id
));
