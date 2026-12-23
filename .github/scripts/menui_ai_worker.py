#!/usr/bin/env python3
"""Bounded Menui Digital AI worker. Creates draft PRs only; never deploys or merges."""
import json, os, pathlib, subprocess, urllib.request

ROOT = pathlib.Path.cwd()
API = "https://api.openai.com/v1/chat/completions"
TOKEN = os.environ["OPENAI_API_KEY"]
MODEL = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")
BASE = os.getenv("GITHUB_BASE_REF", "main")
REPO = os.getenv("GITHUB_REPOSITORY", "rikiagraham4-cyber/Rikizz")
ALLOWED = ("desa/", "kelurahan/", "kecamatan/", "modules/", "assets/icons/")
BLOCKED = ("auth", "security", "supabase", "migration", "database", ".github/workflows/", "config")

def run(*args):
    return subprocess.run(args, cwd=ROOT, check=True, text=True, capture_output=True).stdout.strip()

def tracked_context():
    files = run("git", "ls-files").splitlines()
    selected = [p for p in files if p.lower().endswith(("readme.md", ".html", ".js", ".css"))
                and (p.startswith(("desa/", "kelurahan/", "kecamatan/", "modules/"))
                     or p in ("kantor.html", "index.html"))][:45]
    chunks = []
    for rel in selected:
        p = ROOT / rel
        if p.is_file() and p.stat().st_size <= 18000:
            chunks.append("\n--- FILE: " + rel + " ---\n" + p.read_text(encoding="utf-8", errors="replace")[:9000])
    return "\n".join(chunks)[:90000], files

def ask_ai(context, files):
    system = """You are the autonomous engineering team for Menui Digital, an Indonesian civic portal.
Create a small, useful, role-appropriate improvement each run. Prioritize functional village/kelurahan/kecamatan scaffolds and missing workspaces, not decorative placeholders.
Architecture: modular JS/CSS per feature, unique IDs/function names, mobile-first, accessible Indonesian UI, no duplicate navigation, no fabricated resident data, no public exposure of NIK/KK/finance.
STRICT SAFETY: Only propose complete text files under desa/, kelurahan/, kecamatan/, modules/, or assets/icons/. Never edit auth, security, Supabase config, SQL/migrations, deployment workflows, package files, root shared app entry points, or unrelated features. Never add secrets, API keys, tracking, destructive operations, or production data changes. Do not invent database tables/RPCs; isolate UI scaffolds when backend contracts are unknown and mark integration TODOs. At most 4 files, each <= 16000 chars. Prefer new files. Return ONLY JSON: {"title":"...","summary":"...","files":[{"path":"...","content":"..."}]}. If no safe improvement, return files: []."""
    user = "Repository: " + REPO + ". Base: " + BASE + ".\nTracked paths: " + json.dumps(files[:500], ensure_ascii=False) + "\nRelevant source excerpts:\n" + context + "\nChoose the next highest-value task for Menui Kepulauan. Focus on one module/role per run; build useful working UI logic, not empty cards. Consider villages, Kelurahan Ulunambo (not a desa), and Kecamatan Menui Kepulauan. Output JSON only."
    payload = json.dumps({"model":MODEL,"temperature":0.2,"response_format":{"type":"json_object"},
        "messages":[{"role":"system","content":system},{"role":"user","content":user}]}).encode()
    req = urllib.request.Request(API, data=payload, headers={"Authorization":"Bearer "+TOKEN,"Content-Type":"application/json"})
    with urllib.request.urlopen(req, timeout=180) as response:
        data = json.loads(response.read())
    return json.loads(data["choices"][0]["message"]["content"])

def main():
    context, tracked = tracked_context()
    plan = ask_ai(context, tracked)
    items = plan.get("files", [])
    if not items:
        print("No safe change generated; no PR created.")
        return
    changed = []
    for item in items:
        rel, content = item.get("path", ""), item.get("content", "")
        low = rel.lower()
        parts = pathlib.PurePosixPath(rel).parts
        if not rel.startswith(ALLOWED) or any(x in low for x in BLOCKED):
            raise ValueError("Rejected out-of-scope path: " + rel)
        if not rel or rel.startswith(".") or ".." in parts or len(content) > 16000:
            raise ValueError("Rejected unsafe path or oversized file: " + rel)
        p = ROOT / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(content, encoding="utf-8")
        changed.append(rel)
    if len(changed) > 4:
        raise ValueError("Maximum four files per run.")
    run("git", "diff", "--check")
    if not run("git", "status", "--porcelain"):
        print("No effective changes.")
        return
    slug = "".join(c.lower() if c.isalnum() else "-" for c in plan.get("title","menui-ai-improvement"))[:42].strip("-")
    branch = "ai/" + (slug or "menui-improvement") + "-" + os.getenv("GITHUB_RUN_NUMBER","run")
    run("git", "checkout", "-b", branch)
    run("git", "add", "--", *changed)
    run("git", "commit", "-m", "AI: " + plan.get("title","Menui module improvement"))
    run("git", "push", "origin", branch)
    body = plan.get("summary","Scoped AI-generated improvement.") + "\n\n## Automated safeguards\n- Draft PR only; no merge or production deployment.\n- Changes restricted to agency/module folders.\n- Human review and approval required.\n- Review permissions, backend integration, and regression tests before merging.\n\nFiles:\n" + "\n".join("- " + p for p in changed)
    subprocess.run(["gh","pr","create","--draft","--base",BASE,"--head",branch,
        "--title",plan.get("title","Menui Digital AI improvement")[:240],"--body",body], cwd=ROOT, check=True)
    print("Draft PR created for: " + ", ".join(changed))

if __name__ == "__main__":
    main()
