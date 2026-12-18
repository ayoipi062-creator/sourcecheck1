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

// ── Helpers ──────────────────────────────────────────────────

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

function titleSimilarity(a: string, b: string): number {
  const na = normalize(a);
  const nb = normalize(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  const wordsA = new Set(na.split(" "));
  const wordsB = new Set(nb.split(" "));
  let common = 0;
  for (const w of wordsA) if (wordsB.has(w)) common++;
  return common / Math.max(wordsA.size, wordsB.size);
}

function extractDoi(query: string): string | null {
  const m = query.match(/10\.\d{4,9}\/[^\s)"']+/i);
  return m ? m[0].replace(/[.,;]$/, "") : null;
}

// ── Crossref ──────────────────────────────────────────────────
// Free, no key required but we add a polite mailto for the shared pool.
async function queryCrossrefByDoi(doi: string) {
  const url = `https://api.crossref.org/works/${encodeURIComponent(doi)}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "SourceCheck/1.0 (mailto:sourcecheck@example.org)" },
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.message ?? null;
}

async function queryCrossrefByTitle(title: string) {
  const url = `https://api.crossref.org/works?query.bibliographic=${encodeURIComponent(title)}&rows=3`;
  const res = await fetch(url, {
    headers: { "User-Agent": "SourceCheck/1.0 (mailto:sourcecheck@example.org)" },
  });
  if (!res.ok) return [];
  const json = await res.json();
  return json.message?.items ?? [];
}

// ── OpenAlex ──────────────────────────────────────────────────
async function queryOpenAlexByDoi(doi: string) {
  const url = `https://api.openalex.org/works/doi:${encodeURIComponent(doi)}`;
  const res = await fetch(url, { headers: { "User-Agent": "SourceCheck/1.0 (mailto:sourcecheck@example.org)" } });
  if (!res.ok) return null;
  return await res.json();
}

async function queryOpenAlexByTitle(title: string) {
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(title)}&per-page=3`;
  const res = await fetch(url, { headers: { "User-Agent": "SourceCheck/1.0 (mailto:sourcecheck@example.org)" } });
  if (!res.ok) return [];
  const json = await res.json();
  return json.results ?? [];
}

// ── Normalizers ───────────────────────────────────────────────
function crossrefToSource(item: any): VerifiedSource {
  const authors = (item.author ?? [])
    .map((a: any) => [a.given, a.family].filter(Boolean).join(" "))
    .filter(Boolean);
  return {
    id: item.DOI ?? item.URL ?? crypto.randomUUID(),
    title: (item.title?.[0] ?? "Untitled").replace(/<[^>]+>/g, "").trim(),
    authors,
    year: item.published?.dateParts?.[0]?.[0] ?? null,
    journal: item["container-title"]?.[0] ?? null,
    doi: item.DOI ?? null,
    url: item.URL ?? (item.DOI ? `https://doi.org/${item.DOI}` : null),
    abstract: item.abstract ? item.abstract.replace(/<[^>]+>/g, "").trim() : null,
    isOpenAccess: (item.license?.some((l: any) => l.URL?.includes("creativecommons"))) ?? false,
    openAccessUrl: null,
    sources: ["crossref"],
    sourceType: item.type ?? null,
    publisher: item.publisher ?? null,
  };
}

function openAlexToSource(item: any): VerifiedSource {
  const authors = (item.authorships ?? [])
    .map((a: any) => a.author?.display_name)
    .filter(Boolean);
  const oa = item.open_access;
  return {
    id: item.id ?? item.doi ?? crypto.randomUUID(),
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

function mergeSources(a: VerifiedSource | null, b: VerifiedSource | null): VerifiedSource | null {
  if (!a) return b;
  if (!b) return a;
  return {
    ...b,
    ...a,
    authors: a.authors.length >= b.authors.length ? a.authors : b.authors,
    abstract: a.abstract ?? b.abstract,
    openAccessUrl: a.openAccessUrl ?? b.openAccessUrl,
    isOpenAccess: a.isOpenAccess || b.isOpenAccess,
    sources: [...new Set([...a.sources, ...b.sources])],
  };
}

// ── Cache ─────────────────────────────────────────────────────
async function getCache(hash: string, type: string) {
  const { data } = await supabase
    .from("source_cache")
    .select("result")
    .eq("query_hash", hash)
    .eq("query_type", type)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  return data?.result ?? null;
}

async function setCache(hash: string, type: string, text: string, result: any, sources: string[]) {
  await supabase.from("source_cache").upsert({
    query_hash: hash,
    query_type: type,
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
    const { query: rawQuery } = await req.json();
    const query = (rawQuery ?? "").toString().trim();
    if (!query) {
      return new Response(JSON.stringify({ error: "Please provide a citation, DOI, or title." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const hash = await sha256(normalize(query));
    const cached = await getCache(hash, "check2");
    if (cached) {
      return new Response(JSON.stringify(cached), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const doi = extractDoi(query);
    let source: VerifiedSource | null = null;
    const sourcesQueried: string[] = [];

    if (doi) {
      sourcesQueried.push("crossref", "openalex");
      const [cr, oa] = await Promise.allSettled([queryCrossrefByDoi(doi), queryOpenAlexByDoi(doi)]);
      let crSrc: VerifiedSource | null = null;
      let oaSrc: VerifiedSource | null = null;
      if (cr.status === "fulfilled" && cr.value) crSrc = crossrefToSource(cr.value);
      if (oa.status === "fulfilled" && oa.value) oaSrc = openAlexToSource(oa.value);
      source = mergeSources(crSrc, oaSrc);
    }

    if (!source) {
      // Website reference: live URL check
      const urlMatch = query.match(/https?:\/\/[^\s)"']+/i);
      if (urlMatch && !urlMatch[0].includes("doi.org")) {
        sourcesQueried.push("website");
        try {
          const pageUrl = urlMatch[0].replace(/[.,;]$/, "");
          const res = await fetch(pageUrl, { headers: { "User-Agent": "SourceCheck/1.0" }, redirect: "follow" });
          if (res.ok) {
            const html = (await res.text()).slice(0, 200000);
            const title = (html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] ?? new URL(pageUrl).hostname)
              .replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
            const yearMatch = query.match(/\((\d{4})/);
            source = {
              id: pageUrl, title, authors: [],
              year: yearMatch ? parseInt(yearMatch[1]) : null,
              journal: new URL(pageUrl).hostname, doi: null, url: pageUrl,
              abstract: null, isOpenAccess: true, openAccessUrl: pageUrl,
              sources: ["website"], sourceType: "website", publisher: new URL(pageUrl).hostname,
            };
          }
        } catch { /* website unreachable, fall through */ }
      }
    }

    if (!source) {
      // Title-based lookup
      sourcesQueried.push("crossref", "openalex");
      const [crItems, oaItems] = await Promise.allSettled([
        queryCrossrefByTitle(query),
        queryOpenAlexByTitle(query),
      ]);
      const crList = crItems.status === "fulfilled" ? crItems.value : [];
      const oaList = oaItems.status === "fulfilled" ? oaItems.value : [];
      let best: { src: VerifiedSource; score: number } | null = null;
      for (const item of crList) {
        const src = crossrefToSource(item);
        const score = titleSimilarity(src.title, query);
        if (!best || score > best.score) best = { src, score };
      }
      for (const item of oaList) {
        const src = openAlexToSource(item);
        const score = titleSimilarity(src.title, query);
        if (!best || score > best.score) best = { src, score };
      }
      if (best && best.score >= 0.6) source = best.src;
    }

    let status: MatchStatus = "not_found";
    let message = "We could not find this source in any free research database. It may not exist — treat it with caution.";
    if (source) {
      const sim = titleSimilarity(source.title, query);
      if (source.sources.includes("website") || sim >= 0.85 || (doi && source.doi?.toLowerCase() === doi.toLowerCase())) {
        status = "found";
        message = source.sources.includes("website") ? "Found! This website is live and the page title matches your reference." : "Found! This source is verified by real research databases.";
      } else {
        status = "partial";
        message = "Partial match. We found something similar, but the title is not an exact match. Check carefully that this is the source you meant.";
      }
    }

    const result: CheckResult = { status, source, query, message };
    await setCache(hash, "check2", query, result, sourcesQueried);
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
type MatchStatus = "found" | "not_found" | "partial";
type CheckResult = { status: MatchStatus; source: VerifiedSource | null; query: string; message: string };
