#!/usr/bin/env python3
"""Regression tests for the read-only Menui static audit."""
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).with_name("menui_static_audit.py").resolve()

class StaticAuditTests(unittest.TestCase):
    def run_audit(self, html):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "admin.html").write_text(html, encoding="utf-8")
            result = subprocess.run(
                [sys.executable, str(SCRIPT)],
                cwd=root,
                capture_output=True,
                text=True,
                check=False,
            )
            report = (root / "menui-static-audit.md").read_text(encoding="utf-8")
            return result, report

    def test_clean_page_passes(self):
        result, report = self.run_audit(
            '<!doctype html><html><body><button id="open">Buka</button>'
            '<script>const value = 1;</script></body></html>'
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("Temuan: 0", report)

    def test_duplicate_ids_are_reported(self):
        result, report = self.run_audit(
            '<div id="same"></div><span id="same"></span>'
        )
        self.assertEqual(result.returncode, 0)
        self.assertIn("ID HTML duplikat: same (2 kali)", report)

    def test_invalid_inline_javascript_fails(self):
        result, report = self.run_audit("<script>const = ;</script>")
        self.assertEqual(result.returncode, 1)
        self.assertIn("gagal syntax check", report)


    def test_kantor_finance_containers_are_separate_and_unique(self):
        kantor = SCRIPT.parent.parent / "kantor.html"
        source = kantor.read_text(encoding="utf-8")
        self.assertEqual(source.count('id="financeRows"'), 1)
        self.assertEqual(source.count('id="villageProgramFinanceRows"'), 1)
        self.assertIn("const host=$('villageProgramFinanceRows')", source)
        self.assertIn("$('financeRows').innerHTML=f.map", source)

    def test_missing_local_file_reference_is_reported(self):
        result, report = self.run_audit(
            '<a href="./halaman-yang-tidak-ada.html">Buka</a>'
        )
        self.assertEqual(result.returncode, 0)
        self.assertIn("Rujukan lokal tidak ditemukan", report)

    def test_existing_local_file_reference_passes(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "admin.html").write_text('<link rel="stylesheet" href="./app.css">', encoding="utf-8")
            (root / "app.css").write_text("body{margin:0}", encoding="utf-8")
            result = subprocess.run(
                [sys.executable, str(SCRIPT)], cwd=root,
                capture_output=True, text=True, check=False,
            )
            report = (root / "menui-static-audit.md").read_text(encoding="utf-8")
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertIn("Temuan: 0", report)


    def test_admin_ai_guardian_repair_and_security_buttons_are_wired(self):
        admin = SCRIPT.parent.parent / "admin.html"
        source = admin.read_text(encoding="utf-8")
        self.assertIn('id="aiGuardianRun"', source)
        self.assertIn('id="aiGuardianRepair"', source)
        self.assertIn("async function runAiGuardianPrecheck()", source)
        self.assertIn("function prepareAiGuardianRepair()", source)
        self.assertIn("el('aiGuardianRun')?.addEventListener('click',runAiGuardianPrecheck)", source)
        self.assertIn("el('aiGuardianRepair')?.addEventListener('click',prepareAiGuardianRepair)", source)
        self.assertIn("task.focus()", source)
        # Repair preparation must not invoke production mutations or deployment.
        repair = source.split("function prepareAiGuardianRepair()", 1)[1].split(
            "async function runAiGuardianPrecheck()", 1
        )[0]
        for forbidden in ("db.from(", "db.auth.admin", "deploy", "merge"):
            self.assertNotIn(forbidden, repair.lower())

    def test_free_read_only_project_audit_is_present_and_wired(self):
        admin = SCRIPT.parent.parent / "admin.html"
        source = admin.read_text(encoding="utf-8")
        self.assertIn('id="aiFreeAuditRun"', source)
        self.assertIn('id="aiFreeAuditStatus"', source)
        self.assertIn('id="aiFreeAuditReport"', source)
        self.assertIn("async function runAiFreeProjectAudit()", source)
        self.assertIn("api.github.com/repos/", source)
        self.assertIn("raw.githubusercontent.com/", source)
        self.assertIn("el('aiFreeAuditRun')?.addEventListener('click',runAiFreeProjectAudit)", source)
        audit = source.split("async function runAiFreeProjectAudit()", 1)[1].split(
            "function prepareAiGuardianRepair()", 1
        )[0]
        self.assertIn("DOMParser", audit)
        self.assertIn("data-room", audit)
        self.assertNotIn("db.from(", audit)
        self.assertNotIn("db.auth.admin", audit)
        self.assertNotIn("OPENAI_API_KEY", audit)

    def test_operator_desa_workspace_matches_core_tupoksi(self):
        kantor = SCRIPT.parent.parent / "kantor.html"
        source = kantor.read_text(encoding="utf-8")
        village_home = source.split("function renderVillageHome()", 1)[1].split("function renderRoleHouseHome()", 1)[0]
        operator = village_home.split("operator_desa:{title:", 1)[1].split("  bendahara_desa:", 1)[0]
        for tab in ("residents", "households", "letters", "correspondence",
                    "activities", "reports", "archive", "officeAttendance", "tasks"):
            self.assertIn("'" + tab + "'", operator)
        self.assertNotIn("'fieldReports'", operator)
        self.assertIn("Absensi Operator", source)
        self.assertIn("Dashboard Operator Desa", operator)
        self.assertIn("role==='operator_desa'?'Dashboard Operator Desa'", source)
        self.assertIn("operator_desa", source.split("tasks:[", 1)[0])
        # Operator does not receive unrelated finance, payroll, or village oversight menus.
        self.assertIn("payroll:['bendahara_desa','kepala_desa','sekretaris_desa','staf_desa'", source)
        self.assertIn("fieldReports:['kepala_desa','sekretaris_desa','bpd'", source)
        self.assertIn("tasks:['camat','sekretaris_kecamatan','sekretaris_desa','kepala_desa','operator_desa'", source)

    def test_operator_mutation_workspace_is_present_but_safely_gated(self):
        kantor = SCRIPT.parent.parent / "kantor.html"
        source = kantor.read_text(encoding="utf-8")
        self.assertIn('<button data-tab="mutations">Mutasi Penduduk</button>', source)
        self.assertIn('<div id="mutations" class="module">', source)
        self.assertIn("form pengajuan belum diaktifkan", source.lower())
        self.assertIn("tabs:['residents','households','mutations','letters'", source)
        self.assertIn("mutations:['operator_desa','sekretaris_desa','kepala_desa']", source)
        self.assertIn("mutations:'Mutasi Penduduk'", source)
        self.assertIn("Administrasi Kependudukan", source)
        self.assertIn("Tinjau pengajuan mutasi dan putuskan sesuai kewenangan", source)
        # No live writes to a not-yet-created mutation table.
        self.assertNotIn("db.from('office_resident_mutations')", source)
        design = SCRIPT.parent.parent / "docs" / "RANCANGAN-MUTASI-PENDUDUK.md"
        self.assertTrue(design.exists())
        self.assertIn("belum diterapkan ke Supabase produksi", design.read_text(encoding="utf-8"))

    def test_missing_admin_room_is_reported(self):
        result, report = self.run_audit(
            '<button data-room="ruang-hilang">Buka</button>'
        )
        self.assertEqual(result.returncode, 1)
        self.assertIn("ruang dengan id=ruang-hilang", report)

if __name__ == "__main__":
    unittest.main(verbosity=2)
