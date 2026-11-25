import { useState } from 'react';
import { ShieldCheck, Loader2, AlertTriangle, CheckCircle2, XCircle, Info, Sparkles, ArrowRight, Zap } from 'lucide-react';
import { checkReference } from '@/lib/api';
import type { CheckResult } from '@/lib/types';
import SourceCard from '@/components/SourceCard';
import SaveToProject from '@/components/SaveToProject';

export default function CheckScreen() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onCheck() {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const r = await checkReference(query);
      setResult(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const statusConfig = {
    found: {
      icon: CheckCircle2,
      bg: 'bg-emerald-50 dark:bg-emerald-900/30',
      border: 'border-emerald-400 dark:border-emerald-600',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      titleColor: 'text-emerald-900 dark:text-emerald-300',
      label: 'Found',
      glow: 'shadow-[0_8px_32px_-8px_rgba(16,185,129,0.3)]',
    },
    partial: {
      icon: AlertTriangle,
      bg: 'bg-amber-50 dark:bg-amber-900/30',
      border: 'border-amber-400 dark:border-amber-600',
      iconColor: 'text-amber-600 dark:text-amber-400',
      titleColor: 'text-amber-900 dark:text-amber-300',
      label: 'Partially matches',
      glow: 'shadow-[0_8px_32px_-8px_rgba(245,158,11,0.3)]',
    },
    not_found: {
      icon: XCircle,
      bg: 'bg-red-50 dark:bg-red-900/30',
      border: 'border-red-400 dark:border-red-600',
      iconColor: 'text-red-600 dark:text-red-400',
      titleColor: 'text-red-900 dark:text-red-300',
      label: 'Not found',
      glow: 'shadow-[0_8px_32px_-8px_rgba(239,68,68,0.3)]',
    },
  };

  const cfg = result ? statusConfig[result.status] : null;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="text-center pt-4 pb-2">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-700 shadow-glow mb-4 animate-scale-in">
          <ShieldCheck className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-ink-900 dark:text-ink-100 tracking-tight">
          Check a reference
        </h1>
        <p className="text-base text-ink-500 dark:text-ink-400 mt-2 max-w-md mx-auto leading-relaxed">
          Paste a citation, a DOI, or a title. We check it against real research databases and tell you if it actually exists.
        </p>
        <div className="flex items-center justify-center gap-2 mt-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
            <Zap className="w-3 h-3" /> Crossref + OpenAlex
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-ink-100 dark:bg-ink-800 text-ink-500 dark:text-ink-400">
            Free & instant
          </span>
        </div>
      </div>

      {/* Input */}
      <div className="space-y-3">
        <div className="relative group">
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) onCheck();
            }}
            rows={3}
            placeholder="e.g. Smith, J. (2023). The impact of mobile learning. Journal of Educational Technology. 10.1234/abc123"
            className="w-full px-4 py-3.5 rounded-2xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm leading-relaxed text-ink-900 dark:text-ink-100 transition-all duration-200 focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 dark:focus:ring-brand-900/40 resize-none shadow-soft placeholder:text-ink-300 dark:placeholder:text-ink-500"
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-ink-400 dark:text-ink-500 hidden sm:block">
            Press <kbd className="px-1.5 py-0.5 rounded-md bg-ink-100 dark:bg-ink-800 text-ink-500 dark:text-ink-400 font-mono text-xs border border-ink-200 dark:border-ink-700">Ctrl+Enter</kbd> to check
          </p>
          <button
            onClick={onCheck}
            disabled={loading || !query.trim()}
            className="ml-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-bold text-sm shadow-lift hover:shadow-glow disabled:opacity-40 disabled:shadow-none transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Checking...
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" /> Check it
                <ArrowRight className="w-4 h-4 -ml-0.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-300 text-sm border border-red-200 dark:border-red-800 animate-fade-down">
          <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-3 animate-fade-in">
          <div className="h-20 rounded-2xl skeleton" />
          <div className="h-40 rounded-2xl skeleton" />
        </div>
      )}

      {/* Result */}
      {result && cfg && !loading && (
        <div className="space-y-4 animate-fade-up">
          <div
            className={`flex items-start gap-3.5 p-5 rounded-2xl border-2 ${cfg.bg} ${cfg.border} ${cfg.glow}`}
          >
            <div className={`shrink-0 w-12 h-12 rounded-xl bg-white/70 dark:bg-ink-800/70 flex items-center justify-center`}>
              <cfg.icon className={`w-7 h-7 ${cfg.iconColor}`} />
            </div>
            <div className="flex-1">
              <p className={`font-extrabold text-xl ${cfg.titleColor}`}>
                {cfg.label}
              </p>
              <p className="text-sm text-ink-700 dark:text-ink-300 mt-1 leading-relaxed">{result.message}</p>
            </div>
          </div>

          {result.source && (
            <div className="space-y-3 animate-fade-up" style={{ animationDelay: '0.1s' }}>
              <SourceCard source={result.source} />
              <div className="flex items-center gap-3">
                <SaveToProject source={result.source} />
              </div>
            </div>
          )}

          {result.status === 'not_found' && (
            <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-ink-50 dark:bg-ink-800/50 text-ink-600 dark:text-ink-400 text-sm border border-ink-200 dark:border-ink-700 animate-fade-up" style={{ animationDelay: '0.15s' }}>
              <Info className="w-5 h-5 mt-0.5 shrink-0 text-ink-400 dark:text-ink-500" />
              <div>
                <p className="font-bold text-ink-700 dark:text-ink-300">What this means</p>
                <p className="mt-1 leading-relaxed">
                  We searched Crossref and OpenAlex — two of the largest free research databases — and
                  could not find a match. This reference may be invented by an AI, mistyped, or too
                  new to be indexed. Try searching the title in the <strong>Find</strong> tab.
                </p>
                <a
                  href="#/search"
                  className="inline-flex items-center gap-1.5 mt-3 px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors"
                >
                  <Sparkles className="w-4 h-4" /> Search for it
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
