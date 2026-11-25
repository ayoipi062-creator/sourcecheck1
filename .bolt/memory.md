# Project memory

## Product intent & audience

- Vite + React project with Supabase backend (edge functions, database, secrets management).
- App includes AI-powered summary functionality powered by Google Gemini API.
- Likely has content/article/data views where users can trigger AI-generated summaries.

## Brand personality & voice

- Security-conscious: proactively flags sensitive credentials, advises regenerating leaked keys.
- Production-minded: real, fully featured implementations over demos.
- Helpful and instructional: provides step-by-step UI guidance for setup tasks.

## Visual design & UX direction

- Aesthetic goal: beautiful, non-cookie-cutter, production-worthy pages.
- Stack: Tailwind CSS, React hooks, Lucide React icons — no extra UI/theme/icon packages unless absolutely necessary.
- Path alias: `@/` maps to `src/` for project module imports.
- Bolt UI has a database icon for accessing Secrets and Supabase management.

## Decisions, constraints & rationale

- Google Gemini API supports newer `AQ.`-format keys (introduced May 2026); these require header-based authentication, not URL-embedded keys.
- Gemini edge function code updated to send API key via header method for `AQ.`-format compatibility.
- `GEMINI_API_KEY` must be stored as a Supabase edge function secret (not in frontend code).
- Supabase MCP tools lack a "create secret" function — secrets must be added via Bolt UI manually.
- Secrets are never exposed in frontend code; all API key usage goes through edge functions.
- Framework: vite-react (JSX + Tailwind) with Supabase backend.
- Gemini model updated from retired `gemini-2.0-flash` to `gemini-3.8-flash` after 404 error (model no longer available).
- Edge function redeploy required after model name changes.

## Open questions & assumptions

- Whether `GEMINI_API_KEY` secret has been successfully added via Bolt UI.
- Whether the leaked Gemini key has been regenerated after setup.
- Full scope of the app beyond AI summaries (e.g., what content is being summarized, user auth, data sources).
- Whether other AI features beyond summaries are planned.
- Whether `gemini-3.8-flash` will remain stable or need future updates.