-- Prevent users from changing a decision reason independently of a valid status transition.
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
       and new.status in ('Persetujuan','Pengajuan','Ditolak')
       and private.office_can_access_village(old.village_id, array['kepala_desa']::text[]) then
      if pg_catalog.length(pg_catalog.btrim(coalesce(new.review_note,''))) < 3
         or pg_catalog.length(new.review_note) > 2000 then
        raise exception 'Alasan keputusan Kepala Desa wajib diisi (3–2.000 karakter).';
      end if;
      new.review_note := pg_catalog.btrim(new.review_note);
    elsif old.status = 'Persetujuan'
       and new.status = 'Selesai'
       and private.office_can_access_village(old.village_id, array['kepala_desa']::text[]) then
      null;
    else
      raise exception 'Perubahan status surat tidak sesuai tahapan atau kewenangan jabatan.';
    end if;

    new.reviewed_by := auth.uid();
    new.updated_at := pg_catalog.now();
  elsif new.review_note is distinct from old.review_note then
    raise exception 'Alasan keputusan hanya dapat diubah bersama keputusan status surat yang sah.';
  end if;

  return new;
end;
$function$;

revoke all on function private.enforce_office_letter_status_transition() from public, anon, authenticated;

drop trigger if exists office_letters_enforce_status_transition on public.office_letters;
create trigger office_letters_enforce_status_transition
before update on public.office_letters
for each row execute function private.enforce_office_letter_status_transition();
