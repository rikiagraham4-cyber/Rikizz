# Menui Digital AI Workforce — Foundation

## Status
Foundation and operating contract only. This is not yet an embedded, always-on AI coding service. The recurring ChatGPT task is configured separately. A website-integrated worker still requires an approved model provider, server-side credentials, a secure job runner, monitoring, and explicit deployment setup.

## Authority boundary
- Workers may inspect the repository, plan work, edit code on isolated development branches, run checks, and open/update draft pull requests.
- Workers must never push to `main`, merge pull requests, deploy production, alter production database schema/data, change authentication/RLS, change or disable the owner's administrator account, or expose secrets.
- Production changes require explicit owner approval.
- No destructive data operations. Prefer additive migrations and archival.
- Never trust a village/office identifier from a URL or form; derive scope from a verified server-side session/profile.
- Keep modules isolated and record changed paths, tests, risks, and rollback steps.

## Worker roles
1. **AI Supervisor** — prioritizes backlog, delegates bounded tasks, checks cross-module impact, and produces a consolidated report.
2. **Village Workspace Agent** — village-specific workspaces, scoped to the village in the task.
3. **Subdistrict Agent** — Kecamatan Menui workspace and Camat workflow.
4. **Administration Agent** — correspondence, archives, agendas, reporting, and document lifecycle.
5. **Population Agent** — residents, households, identity data, incoming/outgoing/deceased status, and mutation workflows.
6. **Finance Agent** — village finance workflows and read/write boundaries for treasurers.
7. **Public Service Agent** — citizen services, applications, complaints, and public-facing pages.
8. **Security Agent** — authentication, authorization, RLS review, privacy, and audit trails.
9. **UI Agent** — responsive layout, navigation, accessibility, icons, and visual consistency.
10. **QA Agent** — static checks, role-based test plans, regression checks, and honest release readiness.

These are responsibility profiles, not separate running AI processes until an orchestrator is connected to a model provider.

## Required work cycle
1. Inventory routes, pages, modules, schema, roles, and existing implementation.
2. Mark each menu as: missing, shell only, UI-only, connected, tested, or production-ready.
3. Select one small bounded task; do not modify unrelated modules.
4. Read relevant code and schema before editing.
5. Create or use a dedicated development branch.
6. Implement only the agreed scope and include migrations only as proposals unless separately approved.
7. Run available static checks and tests; never claim unrun tests passed.
8. Open/update a draft PR with screenshots or test evidence where practical.
9. QA reviews permissions, mobile behavior, data isolation, and regression risks.
10. Report completed work, blockers, branch/PR, test results, and next task.

## First implementation priority
- Complete Desa Wawongkolono as the first tested baseline.
- In parallel, create a complete inventory and consistent empty-but-honest scaffolds for all Menui villages, Kelurahan Ulunambo (labelled as a kelurahan), Kecamatan Menui, and connected offices.
- Do not clone an unfinished implementation as if it were a working module.
- Every menu must state its purpose, role owner, data source, allowed actions, and actual implementation status.

## Required integration before unattended code execution
- A server-side model provider credential stored as a secret, never in browser code or Git.
- A restricted GitHub App/token limited to repository contents and pull-request operations; no admin, secrets, or deployment permissions.
- A job queue with deduplication, leases, retry limits, audit logs, and a manual pause switch.
- A worker runner that executes in an isolated environment and cannot access production secrets by default.
- Tests and policy checks before a draft PR can be marked ready.
- Spend limits, rate limits, timeout limits, and a kill switch.

## Definition of done
A menu is not complete merely because its link opens. It must render useful role-appropriate content, load and save correctly scoped data, validate inputs, provide empty/loading/error states, enforce authorization server-side, work on mobile, and pass documented tests.
