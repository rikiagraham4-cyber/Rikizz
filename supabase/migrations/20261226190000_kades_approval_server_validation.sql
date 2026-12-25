-- Enforce village letter and field-report review transitions at database level.
-- Scoped to office_letters and office_village_field_reports only.

create or replace function private.enforce_office_letter_status_transition()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.village_id is distinct from old.village_id then
    raise exception 'Desa surat tidak boleh diubah.';
  end if;

  if new.status is distinct from old.status then
    if auth.uid() is null then
      raise exception 'Perubahan status surat harus dilakukan oleh akun petugas yang login.';
    end if;

    if old.status = 'Pengajuan'
       and new.status = 'Verifikasi'
       and private.office_can_access_village(old.village_id, array['sekretaris_desa']::text[]) then
      null;
    elsif old.status = 'Verifikasi'
       and new.status = 'Persetujuan'
       and private.office_can_access_village(old.village_id, array['kepala_desa']::text[]) then
      null;
    elsif old.status = 'Persetujuan'
       and new.status = 'Selesai'
       and private.office_can_access_village(old.village_id, array['kepala_desa']::text[]) then
      null;
    else
      raise exception 'Perubahan status surat tidak sesuai tahapan atau kewenangan jabatan.';
    end if;

    new.reviewed_by := auth.uid();
    new.updated_at := pg_catalog.now();
  end if;

  return new;
end;
$function$;

revoke all on function private.enforce_office_letter_status_transition() from public, anon, authenticated;

drop trigger if exists office_letters_enforce_status_transition on public.office_letters;
create trigger office_letters_enforce_status_transition
before update of status on public.office_letters
for each row execute function private.enforce_office_letter_status_transition();


create or replace function private.enforce_village_field_report_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_review_changed boolean;
begin
  if new.village_id is distinct from old.village_id then
    raise exception 'Desa laporan tidak boleh diubah.';
  end if;

  v_review_changed :=
    new.status is distinct from old.status
    or new.review_note is distinct from old.review_note
    or new.reviewed_by is distinct from old.reviewed_by
    or new.reviewed_at is distinct from old.reviewed_at;

  if v_review_changed then
    if auth.uid() is null then
      raise exception 'Pemeriksaan laporan harus dilakukan oleh akun petugas yang login.';
    end if;

    if not private.office_can_access_village(
      old.village_id,
      array['kepala_desa','sekretaris_desa','operator_desa']::text[]
    ) then
      raise exception 'Akun tidak memiliki kewenangan meninjau laporan desa ini.';
    end if;

    if old.status not in ('Baru','Ditindaklanjuti') then
      raise exception 'Laporan yang sudah ditutup tidak dapat diubah kembali.';
    end if;

    if new.status not in ('Ditindaklanjuti','Selesai','Ditolak') then
      raise exception 'Status tindak lanjut laporan tidak valid.';
    end if;

    if pg_catalog.length(pg_catalog.btrim(coalesce(new.review_note,''))) < 3
       or pg_catalog.length(new.review_note) > 2000 then
      raise exception 'Catatan pemeriksaan wajib diisi (3–2.000 karakter).';
    end if;

    new.reviewed_by := auth.uid();
    new.reviewed_at := pg_catalog.now();
    new.review_note := pg_catalog.btrim(new.review_note);
    new.updated_at := pg_catalog.now();
  end if;

  return new;
end;
$function$;

revoke all on function private.enforce_village_field_report_review() from public, anon, authenticated;

drop trigger if exists office_village_field_reports_enforce_review on public.office_village_field_reports;
create trigger office_village_field_reports_enforce_review
before update on public.office_village_field_reports
for each row execute function private.enforce_village_field_report_review();

-- Add the same central audit record used by official letter updates.
drop trigger if exists office_audit_field_reports on public.office_village_field_reports;
create trigger office_audit_field_reports
after insert or delete or update on public.office_village_field_reports
for each row execute function private.write_office_audit();
