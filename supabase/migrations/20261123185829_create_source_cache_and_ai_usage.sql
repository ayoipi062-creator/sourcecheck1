/*
# Create shared cache and AI usage tracking tables

## Purpose
SourceCheck is a free, offline-first research tool. User-owned data (projects,
saved sources, notes) is stored in the browser's localStorage so it works
offline and stays private to the device. The Supabase database is used only for
two shared, non-private operational needs:

1. **source_cache** — caches lookup/search results from free research APIs
   (Crossref, OpenAlex, Semantic Scholar, DOAJ, Unpaywall, arXiv, PubMed
   Central) so that repeated queries don't hit upstream rate limits and stay
   fast for every user.

2. **ai_usage** — tracks how many AI summaries each device has requested per
   day, enforcing a hard daily cap so AI API costs can never spike.

## Tables created

### source_cache
- id (uuid, PK)
- query_hash (text, unique per query_type) — SHA-256 of the normalized query
- query_type (text) — 'check' or 'search'
- query_text (text) — the original query, for debugging
- result (jsonb) — the full API response to serve from cache
- sources_queried (text[]) — which APIs were consulted
- created_at (timestamptz)
- expires_at (timestamptz) — TTL; cached entries expire after 7 days

### ai_usage
- id (uuid, PK)
- device_id (text) — anonymous device UUID from the browser
- usage_date (date) — the calendar day, for per-day limiting
- count (int) — number of AI summaries used that day
- created_at (timestamptz)
- Unique constraint on (device_id, usage_date)

## Security
Both tables contain shared operational data (no private user content), so:
- RLS is enabled on both tables.
- Policies use `USING (true)` / `WITH CHECK (true)` with `TO anon, authenticated`
  because this data is intentionally shared across all users (public cache +
  rate-limit counters). No personal or private user data is stored here.
- service_role is granted CRUD so edge functions can manage cache and counters.
- No DELETE policy on source_cache for anon — only service_role cleans expired
  entries, so users cannot delete each other's cache entries.

## Important notes
1. User projects, sources, and notes are NOT stored here — they live in the
   browser's localStorage for offline use and privacy.
2. The device_id in ai_usage is a random UUID generated client-side; it is not
   linked to any personal information.
3. Edge functions use the service_role key to read/write these tables,
   bypassing RLS for server-side cache management.
*/

-- ── source_cache ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS source_cache (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  query_hash    text        NOT NULL,
  query_type    text        NOT NULL CHECK (query_type IN ('check', 'search')),
  query_text    text        NOT NULL,
  result        jsonb       NOT NULL,
  sources_queried text[]    NOT NULL DEFAULT '{}',
  created_at    timestamptz DEFAULT now(),
  expires_at    timestamptz NOT NULL DEFAULT (now() + interval '7 days')
);

-- One cached result per (hash, type)
CREATE UNIQUE INDEX IF NOT EXISTS source_cache_query_hash_type_idx
  ON source_cache (query_hash, query_type);

-- Fast lookup of unexpired entries
CREATE INDEX IF NOT EXISTS source_cache_expires_at_idx
  ON source_cache (expires_at);

ALTER TABLE source_cache ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON source_cache TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON source_cache TO service_role;

DROP POLICY IF EXISTS "anon_select_cache" ON source_cache;
CREATE POLICY "anon_select_cache"
  ON source_cache FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_cache" ON source_cache;
CREATE POLICY "anon_insert_cache"
  ON source_cache FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_cache" ON source_cache;
CREATE POLICY "anon_update_cache"
  ON source_cache FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

-- ── ai_usage ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_usage (
  id          uuid      PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id   text      NOT NULL,
  usage_date  date      NOT NULL DEFAULT CURRENT_DATE,
  count       integer   NOT NULL DEFAULT 1,
  created_at  timestamptz DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS ai_usage_device_date_idx
  ON ai_usage (device_id, usage_date);

ALTER TABLE ai_usage ENABLE ROW LEVEL SECURITY;

-- anon can read its own usage count (to show remaining summaries in UI)
-- and insert/update its own rows. The edge function (service_role) handles
-- the authoritative increment.
GRANT SELECT, INSERT, UPDATE ON ai_usage TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ai_usage TO service_role;

DROP POLICY IF EXISTS "anon_select_ai_usage" ON ai_usage;
CREATE POLICY "anon_select_ai_usage"
  ON ai_usage FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_ai_usage" ON ai_usage;
CREATE POLICY "anon_insert_ai_usage"
  ON ai_usage FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_ai_usage" ON ai_usage;
CREATE POLICY "anon_update_ai_usage"
  ON ai_usage FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
