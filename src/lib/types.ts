// The verified shape of a source, produced by the reference-check and search
// edge functions from real database responses (Crossref, OpenAlex, etc.).
// NEVER constructed from AI guesses — only from real API data.
export interface VerifiedSource {
  id: string;
  title: string;
  authors: string[];
  year: number | null;
  journal: string | null;
  doi: string | null;
  url: string | null;
  abstract: string | null;
  isOpenAccess: boolean;
  openAccessUrl: string | null;
  sources: string[]; // which databases confirmed this source
  sourceType: string | null; // journal-article, preprint, book, etc.
  publisher: string | null;
}

export type MatchStatus = 'found' | 'not_found' | 'partial';

export interface CheckResult {
  status: MatchStatus;
  source: VerifiedSource | null;
  query: string;
  message: string;
}

export interface SearchResult {
  sources: VerifiedSource[];
  total: number;
  query: string;
}

export interface SavedSource extends VerifiedSource {
  savedAt: number;
  notes: string;
  aiSummary: string | null;
}

export interface Project {
  id: string;
  name: string;
  createdAt: number;
  sources: SavedSource[];
}

export type CitationStyle = 'apa' | 'mla' | 'chicago' | 'harvard' | 'vancouver';

export interface AiSummaryResult {
  summary: string;
  remaining: number;
  limit: number;
  warning: string;
}
