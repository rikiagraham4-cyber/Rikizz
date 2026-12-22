-- Dedicated metadata for the Wawongkolono Buku Kas Umum.
-- Safe additive migration: existing finance rows and values are preserved.
alter table public.office_finance_entries
  add column if not exists proof_number text,
  add column if not exists account_code text,
  add column if not exists funding_source text;

comment on column public.office_finance_entries.proof_number is 'Nomor bukti transaksi pada Buku Kas Umum.';
comment on column public.office_finance_entries.account_code is 'Kode rekening kegiatan pada Buku Kas Umum.';
comment on column public.office_finance_entries.funding_source is 'Sumber dana: DD, ADD, atau Operasional Desa.';
