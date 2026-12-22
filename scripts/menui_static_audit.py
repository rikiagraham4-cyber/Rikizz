#!/usr/bin/env python3
"""Read-only Menui Digital static audit. Never edits application files."""
from pathlib import Path
from html.parser import HTMLParser
import re, subprocess, tempfile, json, sys

ROOT = Path(".")
SKIP = {".git", "node_modules", ".github", "supabase"}
HTML_FILES = sorted(p for p in ROOT.rglob("*.html") if not any(x in SKIP for x in p.parts))
issues = []
checked_scripts = 0

class IdParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = {}
        self.room_buttons = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        ident = a.get("id")
        if ident:
            self.ids.setdefault(ident, 0)
            self.ids[ident] += 1
        if tag == "button" and a.get("data-room"):
            self.room_buttons.append(a["data-room"])

for path in HTML_FILES:
    source = path.read_text(encoding="utf-8", errors="replace")
    parser = IdParser()
    parser.feed(source)
    for ident, count in parser.ids.items():
        if count > 1:
            issues.append(("MEDIUM", str(path), f"ID HTML duplikat: {ident} ({count} kali)"))

    for number, match in enumerate(re.finditer(r"<script\\b([^>]*)>([\\s\\S]*?)</script\\s*>", source, re.I), 1):
        attrs, js = match.group(1), match.group(2)
        if re.search(r"\\bsrc\\s*=", attrs, re.I) or not js.strip():
            continue
        checked_scripts += 1
        with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as tmp:
            tmp.write(js)
            temp_path = tmp.name
        result = subprocess.run(["node", "--check", temp_path], capture_output=True, text=True)
        Path(temp_path).unlink(missing_ok=True)
        if result.returncode:
            detail = (result.stderr or result.stdout).strip().splitlines()[-1:]
            issues.append(("HIGH", str(path), f"Inline JavaScript #{number} gagal syntax check: {' '.join(detail)}"))

    if path.name == "admin.html":
        for room in parser.room_buttons:
            if not re.search(r'id=["\\']' + re.escape(room) + r'["\\']', source):
                issues.append(("HIGH", str(path), f"Menu data-room tidak memiliki ruang dengan id={room}"))

report = [
    "# Laporan Audit Statis Menui Digital",
    "",
    "Audit otomatis bersifat baca-saja. Ini bukan pengujian runtime, keamanan database, RLS, atau bukti bebas bug.",
    "",
    f"- Berkas HTML diperiksa: {len(HTML_FILES)}",
    f"- Blok JavaScript inline diperiksa dengan node --check: {checked_scripts}",
    f"- Temuan: {len(issues)}",
    "",
    "## Temuan",
]
if issues:
    for severity, file, detail in issues:
        report.append(f"- **{severity}** — `{file}`: {detail}")
else:
    report.append("Tidak ditemukan duplikasi ID, referensi ruang admin yang hilang, atau kesalahan sintaks pada skrip inline yang diperiksa.")
report += [
    "",
    "## Batasan",
    "- Tidak mengakses Supabase atau data pengguna.",
    "- Tidak mengubah kode, akun, izin, konfigurasi, atau data.",
    "- Tidak memverifikasi tombol melalui browser maupun alur kerja end-to-end.",
    "- Semua temuan perlu ditinjau manusia sebelum perubahan diterapkan.",
]
Path("menui-static-audit.md").write_text("\\n".join(report) + "\\n", encoding="utf-8")
print("\\n".join(report))
high = sum(1 for x in issues if x[0] == "HIGH")
sys.exit(1 if high else 0)
