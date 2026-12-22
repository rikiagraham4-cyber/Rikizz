#!/usr/bin/env python3
"""Create a read-only inventory of the Menui Digital repository."""
from collections import Counter
from pathlib import Path

ROOT = Path('.')
EXCLUDED = {'.git', 'node_modules', '.venv', 'dist', 'build'}
files = sorted(p for p in ROOT.rglob('*') if p.is_file() and not any(part in EXCLUDED for part in p.parts))
counts = Counter(p.suffix.lower() or '[tanpa ekstensi]' for p in files)
groups = {
 'Halaman HTML': [p for p in files if p.suffix.lower() in {'.html', '.htm'}],
 'Stylesheet CSS': [p for p in files if p.suffix.lower() == '.css'],
 'JavaScript': [p for p in files if p.suffix.lower() in {'.js', '.mjs', '.cjs'}],
 'SQL dan migrasi': [p for p in files if p.suffix.lower() == '.sql'],
 'Konfigurasi/workflow': [p for p in files if '.github/workflows' in p.as_posix() or p.name in {'package.json', 'supabase.toml', 'config.toml'}],
 'Dokumentasi': [p for p in files if p.suffix.lower() in {'.md', '.txt'}],
}
lines = ['# Inventaris Struktur Proyek Menui Digital', '', 'Dibuat otomatis dengan pemindaian baca-saja. Tidak ada file aplikasi yang diubah.', '', f'- Total file terdeteksi: **{len(files)}**', '', '## Ringkasan berdasarkan ekstensi', '', '| Ekstensi | Jumlah |', '|---|---:|']
for ext, count in sorted(counts.items()): lines.append(f'| {ext} | {count} |')
for title, entries in groups.items():
 lines += ['', f'## {title}', '']
 lines.extend(f'- {p.as_posix()}' for p in entries) if entries else lines.append('- Belum ditemukan.')
lines += ['', '## Batasan', '- Inventaris ini menunjukkan file yang ada, bukan bukti bahwa seluruh fitur berjalan.', '- Folder dependensi dan hasil build tertentu dikecualikan.', '- Tidak membaca rahasia, mengakses Supabase, atau mengubah akun maupun data.']
Path('menui-project-inventory.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('\n'.join(lines))
