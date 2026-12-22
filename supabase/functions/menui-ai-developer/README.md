# Menui AI Developer — deployment gate

Source: `supabase/functions/menui-ai-developer/index.ts`

## What this first version does
- Requires a valid Supabase access token.
- Looks up the authenticated user's `office_staff` profile server-side.
- Allows only `role = admin_sistem` and `is_active = true`.
- Keeps the OpenAI key server-side; never put it in browser code.
- Accepts one bounded text task (maximum 6,000 characters).
- Sends only that task and a fixed Menui governance system prompt to the configured OpenAI model.
- Returns analysis text only. It has no GitHub, SQL, file-write, account-management, or deployment tools.

## Important limitations
This is an analysis-only first stage. It does not independently crawl the repository or database, write code, create pull requests, or deploy fixes. Scheduled repository audits remain a separate automation.
There is no durable per-user rate limiter or monthly spending cap in this initial source. Do not deploy or enable paid model requests until a persistent rate limit and budget/usage controls are designed and tested.

## Required server configuration
Set secrets in Supabase Edge Function secrets only; never paste them into chat, HTML, GitHub, or browser JavaScript:
- `OPENAI_API_KEY`
- `OPENAI_MODEL` (optional; choose a model available to the account)
Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions. The service-role key must remain server-side.

## Pre-deployment checklist
1. Confirm the `office_staff.user_id`, `role`, and `is_active` columns match this source.
2. Add persistent rate limiting and a hard monthly budget/usage ceiling.
3. Restrict and verify CORS for the production GitHub Pages origin.
4. Test: no token (401), expired token (401), inactive admin (403), non-admin (403), active admin (200), oversized task (400), missing secrets (503), upstream error (502).
5. Verify no account, permissions, resident records, financial records, or production data are changed.
6. Obtain explicit administrator approval before deploying this function or enabling billable OpenAI requests.

## Safety boundary
Never remove/disable the Menui System Administrator or change its role. This function is intentionally not equipped to mutate production data or deploy application changes.
