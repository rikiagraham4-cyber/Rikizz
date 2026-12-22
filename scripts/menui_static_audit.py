#!/usr/bin/env python3
"""Read-only Menui Digital static audit. Never edits application files."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import re, subprocess, tempfile, sys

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
        self.references = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        ident = a.get("id")
        if ident:
            self.ids.setdefault(ident, 0)
            self.ids[ident] += 1
        if tag == "button" and a.get("data-room"):
            self.room_buttons.append(a["data-room"])
        for attr in ("href", "src"):
            value = a.get(attr)
            if value:
                self.references.append((tag, attr, value))

def check_local_reference(page, tag, attr, value, page_ids):
    """Validate local file references and same-page anchors without network access."""
    value = value.strip()
    if not value or value.startswith("#"):
        if value.startswith("#") and len(value) > 1 and unquote(value[1:]) not in page_ids:
            issues.append(("LOW", str(page), f"Anchor tidak ditemukan: {value}"))
        return
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc or value.startswith("//"):
        return
    raw_path = unquote(parsed.path)
    if not raw_path:
        if parsed.fragment and unquote(parsed.fragment) not in page_ids:
            issues.append(("LOW", str(page), f"Anchor tidak ditemukan: #{parsed.fragment}"))
        return
    target = (page.parent / raw_path).resolve()
    if raw_path.startswith("/"):
        target = (ROOT / raw_path.lstrip("/")).resolve()
    if target.is_dir():
        target = target / "index.html"
    try:
        target.relative_to(ROOT.resolve())
    except ValueError:
        return
    if not target.is_file():
        issues.append(("MEDIUM", str(page), f"Rujukan lokal tidak ditemukan ({attr}): {value}"))
    elif parsed.fragment and target.suffix.lower() in {".html", ".htm"}:
        target_source = target.read_text(encoding="utf-8", errors="replace")
        target_parser = IdParser()
        target_parser.feed(target_source)
        if unquote(parsed.fragment) not in target_parser.ids:
            issues.append(("LOW", str(page), f"Anchor tujuan tidak ditemukan: {value}"))

for path in HTML_FILES:
    source = path.read_text(encoding="utf-8", errors="replace")
    parser = IdParser()
    parser.feed(source)
    for ident, count in parser.ids.items():
        if count > 1:
            issues.append(("MEDIUM", str(path), f"ID HTML duplikat: {ident} ({count} kali)"))

    for tag, attr, value in parser.references:
        check_local_reference(path, tag, attr, value, parser.ids)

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
            issues.append(("HIGH", str(path), "Inline JavaScript #" + str(number) + " gagal syntax check: " + " ".join(detail)))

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
        report.append(f"- **{severity}** — {file}: {detail}")
else:
    report.append("Tidak ditemukan duplikasi ID, referensi lokal yang hilang, ruang admin yang hilang, atau kesalahan sintaks pada skrip inline yang diperiksa.")
report += [
    "",
    "## Batasan",
    "- Tidak mengakses Supabase atau data pengguna.",
    "- Tidak mengubah kode, akun, izin, konfigurasi, atau data.",
    "- Tidak memverifikasi tombol melalui browser maupun alur kerja end-to-end.",
    "- Pemeriksaan tautan bersifat statis; URL yang dibentuk oleh JavaScript saat runtime tidak dapat dipastikan.",
    "- Semua temuan perlu ditinjau manusia sebelum perubahan diterapkan.",
]
Path("menui-static-audit.md").write_text("\\n".join(report) + "\\n", encoding="utf-8")
print("\\n".join(report))
high = sum(1 for x in issues if x[0] == "HIGH")
sys.exit(1 if high else 0)
