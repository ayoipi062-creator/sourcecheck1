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

// Hard daily cap per device — keeps AI cost near zero.
const DAILY_LIMIT = 5;
const WARNING = "This summary is AI-generated and may be inaccurate. Always check against the original source.";

// Use Google Gemini free tier (gemini-3.8-flash) via the Google AI Studio API.
// The GEMINI_API_KEY secret is configured in Supabase edge function secrets.
async function generateSummary(source: any): Promise<string> {
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    throw new Error("AI summaries are not available right now. Please try again later.");
  }

  const meta = [
    source.title && `Title: ${source.title}`,
    source.authors?.length && `Authors: ${source.authors.join(", ")}`,
    source.journal && `Journal: ${source.journal}`,
    source.year && `Year: ${source.year}`,
    source.abstract && `Abstract: ${source.abstract}`,
  ].filter(Boolean).join("\n");

  if (!meta) throw new Error("Not enough information to summarize this source.");

  const prompt = `You are a research assistant helping students. Summarize the following academic source in 3-4 simple sentences for a student who may be reading in their second language. Be clear, neutral, and accurate. Do not invent information not present in the source.\n\n${meta}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
      }),
    },
  );
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`AI service error (${res.status}). ${t}`);
  }
  const json = await res.json();
  const text = (json?.candidates?.[0]?.content?.parts ?? []).map((part: { text?: string }) => part.text ?? "").join("");
  if (!text) throw new Error("The AI service returned no summary. Please try again.");
  return text.trim();
}

// ── Usage tracking (durable, server-side) ─────────────────────
async function getTodayUsage(deviceId: string): Promise<number> {
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase
    .from("ai_usage")
    .select("count")
    .eq("device_id", deviceId)
    .eq("usage_date", today)
    .maybeSingle();
  return data?.count ?? 0;
}

async function incrementUsage(deviceId: string): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  const { data: existing } = await supabase
    .from("ai_usage")
    .select("id, count")
    .eq("device_id", deviceId)
    .eq("usage_date", today)
    .maybeSingle();
  if (existing) {
    await supabase.from("ai_usage").update({ count: existing.count + 1 }).eq("id", existing.id);
  } else {
    await supabase.from("ai_usage").insert({ device_id: deviceId, usage_date: today, count: 1 });
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }
  try {
    const { source, deviceId } = await req.json();
    if (!source || !deviceId) {
      return new Response(JSON.stringify({ error: "Missing source or device ID." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const used = await getTodayUsage(deviceId);
    if (used >= DAILY_LIMIT) {
      return new Response(JSON.stringify({
        summary: null,
        remaining: 0,
        limit: DAILY_LIMIT,
        warning: `You have used all ${DAILY_LIMIT} free AI summaries for today. Come back tomorrow, or read the original source directly.`,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const summary = await generateSummary(source);
    await incrementUsage(deviceId);
    const remaining = DAILY_LIMIT - (used + 1);

    return new Response(JSON.stringify({ summary, remaining, limit: DAILY_LIMIT, warning: WARNING }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
