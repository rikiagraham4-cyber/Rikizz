# Manifest Tupoksi Menui Digital

Manifest adalah daftar fitur dan alur kerja yang menjadi acuan audit AI. **Jangan mengisi atau mengesahkan daftar tugas berdasarkan tebakan AI.** Gunakan dokumen tupoksi/SOP resmi yang disetujui Admin dan instansi terkait.

## Status dan format

Manifest hanya dipakai untuk pemeriksaan kesesuaian bila:
- `status` bernilai `approved`;
- versi dokumen dicatat;
- setiap jabatan memiliki daftar fitur yang sudah ditinjau;
- Admin menyetujui sumber dan isi manifest.

Contoh struktur (template, bukan tupoksi resmi):

```js
window.MenuiTupoksiManifest = {
  status: 'draft',
  version: '0.1.0',
  source: 'Menunggu dokumen tupoksi resmi dan persetujuan Admin',
  roles: {
    'sekretaris-desa': {
      features: [
        // { id: 'id-fitur', label: 'Nama fitur', workflows: [] }
      ]
    }
  }
};
```

Jangan ubah status menjadi `approved` sebelum diverifikasi. Auditor akan berhenti pada status `manifest_required` jika manifest belum disahkan.

## Penanda halaman

Setelah halaman diverifikasi, tambahkan metadata yang sesuai:
- Pada `<body>` atau `<html>`: `data-menui-role="sekretaris-desa"`
- Pada elemen fitur: `data-menui-feature="id-fitur"`

Gunakan ID yang stabil dan unik. Penanda hanya metadata audit, bukan pengganti pemeriksaan hak akses server-side.

## Batas audit

Auditor membandingkan penanda fitur yang terlihat di DOM dengan manifest. Ia belum membuktikan bahwa tombol benar-benar bekerja, bahwa kebijakan RLS benar, atau bahwa suatu fitur sah secara hukum. Itu memerlukan pengujian fungsi, audit server/database read-only, dan pemeriksaan manusia.

Temuan dikirim ke koordinator untuk diteruskan sebagai permintaan tinjauan. Pada versi ini, spesialis lain menerima event/permintaan koordinasi; belum ada model AI mandiri yang menjalankan tugas atau memperbaiki kode secara otomatis.
