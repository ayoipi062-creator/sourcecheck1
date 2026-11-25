import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const UA = "SourceCheck/1.0 (mailto:sourcecheck@example.org)";

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ── OpenAlex ──────────────────────────────────────────────────
async function searchOpenAlex(query: string, perPage: number) {
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=${perPage}&filter=is_oa:true`;
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) return [];
  const json = await res.json();
  return (json.results ?? []).map(openAlexToSource);
}

// ── CORE ──────────────────────────────────────────────────────
async function searchCore(query: string, perPage: number) {
  const url = `https://api.core.ac.uk/v3/search/works?q=${encodeURIComponent(query)}&limit=${perPage}`;
  // CORE requires an API key in production; skip if not configured.
  const apiKey = Deno.env.get("CORE_API_KEY");
  if (!apiKey) return [];
  try {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${apiKey}`, "User-Agent": UA } });
    if (!res.ok) return [];
    const json = await res.json();
    return (json.results ?? []).map((item: any): VerifiedSource => ({
      id: item.id?.toString() ?? crypto.randomUUID(),
      title: item.title ?? "Untitled",
      authors: (item.authors ?? []).map((a: any) => a.name).filter(Boolean),
      year: item.yearPublished ?? null,
      journal: item.publisher ?? null,
      doi: item.doi ?? null,
      url: item.downloadUrl ?? item.sourceFulltextUrls?.[0] ?? null,
      abstract: item.abstract ?? null,
      isOpenAccess: true,
      openAccessUrl: item.downloadUrl ?? item.sourceFulltextUrls?.[0] ?? null,
      sources: ["core"],
      sourceType: item.documentType ?? null,
      publisher: item.publisher ?? null,
    }));
  } catch {
    return [];
  }
}

// ── DOAJ ──────────────────────────────────────────────────────
async function searchDoaj(query: string, perPage: number) {
  const url = `https://doaj.org/api/search/articles/${encodeURIComponent(query)}?page=1&pageSize=${perPage}`;
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) return [];
    const json = await res.json();
    return (json.results ?? []).map((item: any): VerifiedSource => ({
      id: item.id ?? crypto.randomUUID(),
      title: item.bibjson?.title ?? "Untitled",
      authors: (item.bibjson?.author ?? []).map((a: any) => a.name).filter(Boolean),
      year: item.bibjson?.year ? parseInt(item.bibjson.year, 10) : null,
      journal: item.bibjson?.journal?.title ?? null,
      doi: item.bibjson?.doi ?? null,
      url: item.bibjson?.link?.find((l: any) => l.type === "fulltext")?.url ?? null,
      abstract: item.bibjson?.abstract ?? null,
      isOpenAccess: true,
      openAccessUrl: item.bibjson?.link?.find((l: any) => l.type === "fulltext")?.url ?? null,
      sources: ["doaj"],
      sourceType: "journal-article",
      publisher: item.bibjson?.journal?.publisher ?? null,
    }));
  } catch {
    return [];
  }
}

function openAlexToSource(item: any): VerifiedSource {
  const authors = (item.authorships ?? []).map((a: any) => a.author?.display_name).filter(Boolean);
  const oa = item.open_access;
  return {
    id: item.id ?? crypto.randomUUID(),
    title: (item.title ?? "Untitled").replace(/<[^>]+>/g, "").trim(),
    authors,
    year: item.publication_year ?? null,
    journal: item.primary_location?.source?.display_name ?? null,
    doi: item.doi?.replace("https://doi.org/", "") ?? null,
    url: item.id ?? (item.doi ? `https://doi.org/${item.doi}` : null),
    abstract: reconstructOpenAlexAbstract(item.abstract_inverted_index),
    isOpenAccess: oa?.is_oa ?? false,
    openAccessUrl: oa?.oa_url ?? null,
    sources: ["openalex"],
    sourceType: item.type ?? null,
    publisher: item.primary_location?.source?.host_organization_name ?? null,
  };
}

function reconstructOpenAlexAbstract(inv: any): string | null {
  if (!inv) return null;
  const words: [number, string][] = [];
  for (const [word, positions] of Object.entries(inv)) {
    for (const pos of positions as number[]) words.push([pos, word]);
  }
  words.sort((a, b) => a[0] - b[0]);
  return words.map((w) => w[1]).join(" ");
}

function dedupeAndRank(items: VerifiedSource[]): VerifiedSource[] {
  const seen = new Map<string, VerifiedSource>();
  for (const src of items) {
    const key = src.doi?.toLowerCase() ?? src.title.toLowerCase();
    const existing = seen.get(key);
    if (!existing) {
      seen.set(key, src);
    } else {
      existing.sources = [...new Set([...existing.sources, ...src.sources])];
      existing.isOpenAccess = existing.isOpenAccess || src.isOpenAccess;
      existing.openAccessUrl = existing.openAccessUrl ?? src.openAccessUrl;
    }
  }
  // Open-access first, then by year desc
  return Array.from(seen.values()).sort((a, b) => {
    if (a.isOpenAccess !== b.isOpenAccess) return a.isOpenAccess ? -1 : 1;
    return (b.year ?? 0) - (a.year ?? 0);
  });
}

// ── Cache ─────────────────────────────────────────────────────
async function getCache(hash: string) {
  const { data } = await supabase
    .from("source_cache")
    .select("result")
    .eq("query_hash", hash)
    .eq("query_type", "search")
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  return data?.result ?? null;
}

async function setCache(hash: string, text: string, result: any, sources: string[]) {
  await supabase.from("source_cache").upsert({
    query_hash: hash,
    query_type: "search",
    query_text: text,
    result,
    sources_queried: sources,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  }, { onConflict: "query_hash,query_type" });
}

// ── Main ──────────────────────────────────────────────────────
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }
  try {
    const { query: rawQuery, perPage = 20 } = await req.json();
    const query = (rawQuery ?? "").toString().trim();
    if (!query) {
      return new Response(JSON.stringify({ error: "Please provide a search term." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const hash = await sha256(`search:${query.toLowerCase().trim()}:${perPage}`);
    const cached = await getCache(hash);
    if (cached) {
      return new Response(JSON.stringify(cached), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const sourcesQueried = ["openalex", "doaj", "core"];
    const [oa, doaj, core] = await Promise.allSettled([
      searchOpenAlex(query, perPage),
      searchDoaj(query, Math.min(perPage, 10)),
      searchCore(query, Math.min(perPage, 10)),
    ]);
    const all: VerifiedSource[] = [];
    if (oa.status === "fulfilled") all.push(...oa.value);
    if (doaj.status === "fulfilled") all.push(...doaj.value);
    if (core.status === "fulfilled") all.push(...core.value);

    const ranked = dedupeAndRank(all).slice(0, perPage);
    const result: SearchResult = { sources: ranked, total: ranked.length, query };
    await setCache(hash, query, result, sourcesQueried);
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

type VerifiedSource = {
  id: string; title: string; authors: string[]; year: number | null;
  journal: string | null; doi: string | null; url: string | null;
  abstract: string | null; isOpenAccess: boolean; openAccessUrl: string | null;
  sources: string[]; sourceType: string | null; publisher: string | null;
};
type SearchResult = { sources: VerifiedSource[]; total: number; query: string };
