import { useState } from 'react';
import { Search, Loader2, AlertTriangle, FileSearch, ArrowRight } from 'lucide-react';
import { searchSources } from '@/lib/api';
import type { SearchResult } from '@/lib/types';
import SourceCard from '@/components/SourceCard';
import SaveToProject from '@/components/SaveToProject';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSearch() {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const r = await searchSources(query);
      setResults(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center pt-4 pb-2">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-700 shadow-glow mb-4 animate-scale-in">
          <FileSearch className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-ink-900 dark:text-ink-100 tracking-tight">
          Find open-access sources
        </h1>
        <p className="text-base text-ink-500 dark:text-ink-400 mt-2 max-w-md mx-auto leading-relaxed">
          Search a topic and we show free, legal full-text sources first.
        </p>
        <div className="flex items-center justify-center gap-2 mt-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
            OpenAlex + DOAJ + CORE
          </span>
        </div>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1 group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-300 dark:text-ink-500 group-focus-within:text-brand-500 transition-colors" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
            placeholder="e.g. climate change adaptation agriculture"
            className="w-full pl-10 pr-4 py-3.5 rounded-2xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm text-ink-900 dark:text-ink-100 transition-all duration-200 focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 dark:focus:ring-brand-900/40 shadow-soft placeholder:text-ink-300 dark:placeholder:text-ink-500"
          />
        </div>
        <button
          onClick={onSearch}
          disabled={loading || !query.trim()}
          className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-bold text-sm shadow-lift hover:shadow-glow disabled:opacity-40 disabled:shadow-none transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shrink-0"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          <span className="hidden sm:inline">{loading ? 'Searching...' : 'Search'}</span>
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-300 text-sm border border-red-200 dark:border-red-800 animate-fade-down">
          <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="space-y-3 animate-fade-in">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 rounded-2xl skeleton" style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
      )}

      {results && !loading && (
        <div className="space-y-4 animate-fade-up">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-ink-500 dark:text-ink-400">
              {results.total > 0
                ? `${results.total} source${results.total === 1 ? '' : 's'} found`
                : 'No sources found. Try different or broader keywords.'}
            </p>
            {results.total > 0 && (
              <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/40 px-2.5 py-1 rounded-full border border-brand-200 dark:border-brand-800">
                Free full text shown first
              </span>
            )}
          </div>
          {results.sources.map((src, i) => (
            <div
              key={src.id}
              className="space-y-2 animate-fade-up"
              style={{ animationDelay: `${Math.min(i * 0.06, 0.4)}s` }}
            >
              <SourceCard source={src} />
              <SaveToProject source={src} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
