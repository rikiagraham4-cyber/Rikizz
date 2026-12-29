# Modul Kegiatan Desa — Wawongkolono

Tanggal audit: 29 Desember 2026  
Entry point pusat: kantor.html  
Renderer: kegiatan-desa.js  
Stylesheet: kegiatan-desa.css  
Global API: window.MenuiActivities.mount(ctx)

## Tujuan dan navigasi

Ruang ini mencatat rencana dan pelaksanaan kegiatan Pemerintahan Desa Wawongkolono dari pengajuan sampai evaluasi dan arsip bukti. Modul dimuat oleh kantor.html setelah portal pusat memverifikasi akun petugas. Modul tidak membuat login, sesi, atau koneksi Supabase sendiri.

Navigasi kerja:
1. Buka tab Kegiatan pada portal pusat.
2. Buat rencana kegiatan bila role diizinkan.
3. Sekretaris Desa memeriksa kelengkapan.
4. Operator memperbaiki dan mengirim ulang bila diminta.
5. Kepala Desa menyetujui atau menolak.
6. Pelaksana memperbarui progres dan bukti.
7. Kepala Desa mengevaluasi, meminta tindak lanjut, atau menutup kegiatan.
8. Gunakan laporan yang tampil untuk cetak/ekspor.

## Komponen UI yang ditemukan

- Ringkasan statistik: total, menunggu pemeriksaan/persetujuan, berjalan, selesai.
- Form rencana kegiatan: nama, PIC, lokasi, tanggal, target, tujuan, uraian.
- Daftar kartu kegiatan dengan status, progres, PIC, target, tujuan, catatan dan bukti.
- Form unggah bukti foto/PDF.
- Tombol tindakan berdasarkan role dan status.
- Tombol muat ulang.
- Cetak, PDF, Word (.doc), dan Excel (.xlsx).
- Pesan status/error untuk proses simpan dan muat data.

## Fitur dan kewenangan

| Role | Tindakan pada UI | Batas kewenangan |
|---|---|---|
| Kepala Desa | Membuat rencana; menyetujui/menolak; memperbarui progres; evaluasi dan menutup kegiatan; unggah bukti. | Keputusan pimpinan; tidak boleh mengubah village_id atau identitas pembuat. |
| Sekretaris Desa | Membuat rencana; memeriksa; meneruskan ke persetujuan atau meminta perbaikan; memperbarui progres; unggah bukti. | Pemeriksaan administrasi, bukan keputusan akhir Kepala Desa. |
| Operator Desa | Membuat rencana; mengirim ulang setelah perbaikan; memperbarui progres; unggah bukti. | Input dan pelaksanaan teknis; tidak menyetujui kegiatan. |
| Kaur/Kasi Desa | Memperbarui progres dan mengunggah bukti pada status yang diizinkan. | Hanya pelaksanaan sesuai bidang/penugasan. |
| BPD, Kepala Dusun, Staf, RT/RW, dan Camat | Baca sesuai policy/RLS yang berlaku. | Tidak diberi aksi create/approve/review oleh renderer ini. Hak baca harus diuji dengan JWT tiap role. |

### Transisi status yang dirancang pada kode

- Pengajuan awal: Rencana dikirim sebagai Menunggu Pemeriksaan.
- Sekretaris Desa: Menunggu Pemeriksaan → Menunggu Persetujuan atau Perlu Perbaikan.
- Operator: Perlu Perbaikan → Menunggu Pemeriksaan setelah revisi.
- Kepala Desa: Menunggu Persetujuan → Disetujui atau Ditolak.
- Pelaksana yang diizinkan: Disetujui/Berjalan/Perlu Tindak Lanjut → Berjalan atau Menunggu Evaluasi.
- Kepala Desa: Menunggu Evaluasi → Selesai atau Perlu Tindak Lanjut.

Pemeriksaan status pada UI bukan pengaman utama. Trigger database office_guard_activity_workflow_update pada migration repository harus menolak perubahan role/status yang tidak sah.

## Integrasi data

Tabel yang dipakai oleh renderer:
- office_activities: data kegiatan, PIC, tujuan, lokasi, tanggal, target, progres, status, catatan, dan metadata pembuat/pemeriksa.
- office_activity_evidence: metadata file bukti, relasi activity_id, village_id, caption, path, nama file, MIME, ukuran, pengunggah, waktu.
- Storage bucket: office-activity-evidence (privat).
- File bukti yang didukung: image/jpeg, image/png, image/webp, application/pdf.
- Batas ukuran yang didefinisikan migration: maksimal 10 MB per file.
- Signed URL unduhan dibuat dengan masa berlaku 3.600 detik.

Renderer memakai client Supabase yang disuntikkan portal pusat dan melakukan SELECT/INSERT/UPDATE langsung ke tabel yang ada; tidak ditemukan RPC khusus pada file JS ini. Validasi transisi server-side berada pada trigger/migration, bukan hanya tombol.

## Kontrak sesi dan isolasi desa

Context mount yang dibutuhkan:
- root: elemen panel kegiatan.
- db: client Supabase portal pusat.
- user: akun login yang telah diverifikasi.
- profile: profil office_staff terverifikasi.
- currentVillage/villageId: harus berasal dari profil sesi yang cocok, bukan parameter URL bebas.
- villages: daftar nama untuk label UI.

Kode saat ini memilih villageId dari ctx.currentVillage terlebih dahulu, lalu profile.village_id. Sebelum aktivasi operasional, pastikan kantor.html hanya mengisi ctx.currentVillage dari profil/penugasan yang telah diverifikasi. Jangan pernah mempercayai nilai dari query string tanpa validasi server. RLS wajib memeriksa auth.uid(), akun aktif, role, scope desa, dan village_id untuk setiap operasi.

Tidak boleh ada akses lintas desa. Tidak ada fitur hapus permanen pada UI. Jangan menghapus kegiatan atau bukti untuk memperbaiki kesalahan; gunakan status/koreksi dan audit trail.

## Status implementasi

- JavaScript dan CSS khusus modul tersedia di main.
- Script kegiatan-desa.js dimuat oleh kantor.html.
- Renderer membaca office_activities dan office_activity_evidence.
- Form create, review, approve/reject, progress, evaluasi, upload evidence, dan ekspor tersedia dalam kode.
- Migration workflow kegiatan berada di supabase/migrations/20261225_wawongkolono_kegiatan_workflow.sql pada repository.
- Keberadaan migration di Git tidak membuktikan migration sudah diterapkan pada project produksi.
- Belum ada bukti uji browser akun nyata dan JWT lintas role pada pelaksanaan audit ini.

## Risiko dan pekerjaan tersisa

1. Pastikan ctx.currentVillage di kantor.html hanya berasal dari profil terverifikasi; pertimbangkan menolak mount jika profile.scope_type bukan desa atau village_id tidak cocok.
2. Uji RLS untuk role Kades, Sekdes, Operator, Kaur, Kasi, BPD, Kepala Dusun, Staf, RT/RW, dan Camat.
3. Uji bahwa pengguna dari desa lain tidak dapat membaca, mengubah, atau mengunggah bukti kegiatan Wawongkolono.
4. Uji transisi status sah dan tidak sah dengan JWT nyata; jangan hanya menguji state UI.
5. Uji batas file 10 MB, MIME, signed URL, akses bucket privat, dan kedaluwarsa URL.
6. Uji upload gagal, jaringan putus, klik berulang, dan pengiriman ganda.
7. Uji ekspor/cetak di HP dan laptop; pastikan hanya kolom yang memang boleh dilihat ikut diekspor.
8. Uji cleanup event/listener saat berpindah tab agar tidak terjadi mount ganda.
9. Cocokkan migration repository dengan migration history Supabase melalui pemeriksaan baca-saja sebelum menganggap schema aktif.

## Hasil pemeriksaan kode pada audit 29 Desember 2026

- Ditemukan fungsi mount, load, createActivity, updateRow, handleAction, uploadEvidence, printReport, pdfReport, wordReport, dan excelReport.
- Query data memakai office_activities dan office_activity_evidence.
- Tidak ditemukan pemanggilan RPC langsung pada file JS.
- Tombol tindakan dibatasi role dan status di UI.
- Tidak dilakukan pengujian browser, akun nyata, JWT, RLS, Storage, atau migration produksi pada audit ini.
- Tidak ada perubahan kode, data, skema, RLS, akun, secret, atau deployment dalam spesifikasi ini.
