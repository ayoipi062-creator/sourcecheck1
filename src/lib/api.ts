import { getDeviceId } from './store';
import type { CheckResult, SearchResult, AiSummaryResult, VerifiedSource } from './types';

const fnBase = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

async function callFn<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${fnBase}/${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${anonKey}`,
      apikey: anonKey,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Request failed (${res.status}). ${text}`);
  }
  const data = await res.json();
  if (data && data.error) throw new Error(data.error);
  return data as T;
}

export function checkReference(query: string): Promise<CheckResult> {
  return callFn<CheckResult>('check-reference', { query });
}

export function searchSources(query: string, perPage = 20): Promise<SearchResult> {
  return callFn<SearchResult>('search-sources', { query, perPage });
}

export function getAiSummary(source: VerifiedSource): Promise<AiSummaryResult> {
  return callFn<AiSummaryResult>('ai-summary', { source, deviceId: getDeviceId() });
}
