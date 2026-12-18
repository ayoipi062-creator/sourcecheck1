import { useEffect, useState } from 'react';
import { ShieldCheck, Loader2, AlertTriangle, CheckCircle2, XCircle, Info, Sparkles, ArrowRight, Zap, ListChecks, Copy, Check, History, Database, FileSearch, BadgeCheck, ShieldCheck, Zap, BookOpen, FolderOpen, Sparkles, Globe } from 'lucide-react';
import { checkReference } from '@/lib/api';
import type { CheckResult } from '@/lib/types';
import SourceCard from '@/components/SourceCard';
import SaveToProject from '@/components/SaveToProject';
import { formatCitation } from '@/lib/cite';

export default function CheckScreen() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [batchMode, setBatchMode] = useState(false);
  const [batchResults, setBatchResults] = useState<CheckResult[]>([]);
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('sc-history') ?? '[]'); } catch { return []; }
  });
  useEffect(() => { localStorage.setItem('sc-history', JSON.stringify(history.slice(0, 5))); }, [history]);
  function remember(q: string) { setHistory((h) => [q, ...h.filter((x) => x !== q)].slice(0, 5)); }
  async function copyText(label: string, text: string) {
    try { await navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(null), 2000); } catch { /* clipboard unavailable */ }
  }
  function bibtex(src: NonNullable<CheckResult['source']>) {
    const key = `${(src.authors[0] ?? 'source').split(' ').pop()?.toLowerCase() ?? 'source'}${src.year ?? ''}`;
    return `@article{${key},\n  title = {${src.title}},\n  author = {${src.authors.join(' and ')}},\n  year = {${src.year ?? ''}},\n  journal = {${src.journal ?? ''}},\n  doi = {${src.doi ?? ''}}\n}`;
  }

  function splitReferences(text: string): string[] {
    const byBlank = text.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
    const parts = byBlank.length > 1 ? byBlank : text.split('\n').map((s) => s.trim()).filter(Boolean);
    return parts.map((s) => s.replace(/^\d+[.)]\s*/, '')).slice(0, 20);
  }

  async function onBatchCheck() {
    const refs = splitReferences(query);
    if (refs.length === 0) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setBatchResults([]);
    setBatchProgress({ done: 0, total: refs.length });
    const out: CheckResult[] = [];
    for (const ref of refs) {
      try {
        out.push(await checkReference(ref));
      } catch {
        out.push({ status: 'not_found', source: null, query: ref, message: 'Check failed for this reference. Please try it on its own.' });
      }
      setBatchResults([...out]);
      setBatchProgress({ done: out.length, total: refs.length });
    }
    setLoading(false);
  }

  async function onCheck() {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const r = await checkReference(query);
      setResult(r);
      remember(query.trim());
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
      <div className="relative overflow-hidden text-center rounded-[2rem] px-5 py-10 sm:px-10 bg-gradient-to-br from-brand-700 via-brand-600 to-emerald-500 shadow-glow">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-emerald-300/20 blur-2xl" />
        <div className="relative">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-700 shadow-glow mb-4 animate-scale-in">
          <ShieldCheck className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
          Is this reference real?
        </h1>
        <p className="text-base sm:text-lg text-emerald-50/90 mt-3 max-w-xl mx-auto leading-relaxed">
          Paste one citation — or your whole reference list. We check each one against real research databases and flag the ones that don't exist.
        </p>
        <div className="flex items-center justify-center gap-2 mt-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
            <Zap className="w-3 h-3" /> Crossref + OpenAlex
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-ink-100 dark:bg-ink-800 text-ink-500 dark:text-ink-400">
            Free & instant
          </span>
        </div>
        <p className="text-xs text-emerald-50/80 mt-4 font-semibold">Checked against Crossref · OpenAlex · Semantic Scholar · Unpaywall — 250M+ real papers</p>
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
          <button onClick={() => { setBatchMode(false); setQuery('10.1038/171737a0'); }} className="px-3.5 py-2 rounded-full text-xs font-bold bg-white/95 border-2 border-transparent text-ink-700 hover:border-brand-300 transition-colors">Try a real DOI</button>
          <button onClick={() => { setBatchMode(false); setQuery('Johnson, M. (2024). The secret effects of moonlight on student grades. Journal of Imaginary Studies. 10.9999/fake123'); }} className="px-3.5 py-2 rounded-full text-xs font-bold bg-white/95 border-2 border-transparent text-ink-700 hover:border-red-400 transition-colors">Try a fake citation</button>
        </div>
        <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto mt-8">
          {[['250M+','real papers'],['4','databases'],['Free','no sign-up']].map(([n,l]) => (
            <div key={l} className="rounded-2xl bg-white/10 backdrop-blur px-3 py-3 border border-white/20">
              <p className="text-xl sm:text-2xl font-extrabold text-white">{n}</p>
              <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-50/80">{l}</p>
            </div>
          ))}
        </div>
        </div>
      </div>

      {/* Mode toggle */}
      <div className="flex items-center justify-center gap-2">
        <button onClick={() => setBatchMode(false)} className={`px-4 py-2 rounded-full text-sm font-bold border-2 transition-colors ${!batchMode ? 'bg-brand-600 text-white border-brand-600' : 'bg-white dark:bg-ink-800 text-ink-500 dark:text-ink-400 border-ink-200 dark:border-ink-700'}`}>
          One reference
        </button>
        <button onClick={() => setBatchMode(true)} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold border-2 transition-colors ${batchMode ? 'bg-brand-600 text-white border-brand-600' : 'bg-white dark:bg-ink-800 text-ink-500 dark:text-ink-400 border-ink-200 dark:border-ink-700'}`}>
          <ListChecks className="w-4 h-4" /> Whole reference list
        </button>
      </div>

      {/* Input */}
      <div className="space-y-3">
        <div className="relative group">
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) (batchMode ? onBatchCheck() : onCheck());
            }}
            rows={batchMode ? 10 : 3}
            placeholder={batchMode ? 'Paste your whole reference list — one reference per line, or separated by a blank line. Up to 20 at a time.' : 'e.g. Smith, J. (2023). The impact of mobile learning. Journal of Educational Technology. 10.1234/abc123'}
            className="w-full px-4 py-3.5 rounded-2xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-sm leading-relaxed text-ink-900 dark:text-ink-100 transition-all duration-200 focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 dark:focus:ring-brand-900/40 resize-none shadow-soft placeholder:text-ink-300 dark:placeholder:text-ink-500"
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-ink-400 dark:text-ink-500 hidden sm:block">
            Press <kbd className="px-1.5 py-0.5 rounded-md bg-ink-100 dark:bg-ink-800 text-ink-500 dark:text-ink-400 font-mono text-xs border border-ink-200 dark:border-ink-700">Ctrl+Enter</kbd> to check
          </p>
          <button
            onClick={batchMode ? onBatchCheck : onCheck}
            disabled={loading || !query.trim()}
            className="ml-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-bold text-sm shadow-lift hover:shadow-glow disabled:opacity-40 disabled:shadow-none transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> {batchMode && batchProgress ? `Checking ${batchProgress.done}/${batchProgress.total}...` : 'Checking...'}
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" /> {batchMode ? 'Check all' : 'Check it'}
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
              <div className="flex flex-wrap gap-2">
                {[
                  ['Title', !!result.source.title],
                  ['Authors', result.source.authors.length > 0],
                  ['Year', !!result.source.year],
                  ['DOI', !!result.source.doi],
                  ['Free full text', result.source.isOpenAccess],
                ].map(([label, ok]) => (
                  <span key={label as string} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${ok ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' : 'bg-ink-100 dark:bg-ink-800 text-ink-400 dark:text-ink-500 border-ink-200 dark:border-ink-700'}`}>
                    {ok ? <Check className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} {label as string}
                  </span>
                ))}
                {result.source.sources.map((s) => (
                  <span key={s} className="px-2.5 py-1 rounded-full text-xs font-bold bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">Matched in {s}</span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <SaveToProject source={result.source} />
                <button onClick={() => copyText('apa', formatCitation(result.source!, 'apa'))} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-ink-800 border-2 border-ink-200 dark:border-ink-700 text-sm font-bold text-ink-700 dark:text-ink-200 hover:border-brand-400 transition-colors">
                  {copied === 'apa' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />} {copied === 'apa' ? 'Copied!' : 'Copy APA citation'}
                </button>
                <button onClick={() => copyText('bib', bibtex(result.source!))} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-ink-800 border-2 border-ink-200 dark:border-ink-700 text-sm font-bold text-ink-700 dark:text-ink-200 hover:border-brand-400 transition-colors">
                  {copied === 'bib' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />} {copied === 'bib' ? 'Copied!' : 'Copy BibTeX'}
                </button>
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
      {!result && batchResults.length === 0 && !loading && (
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: FileSearch, title: '1. Paste it', text: 'One citation, a DOI, or your whole reference list from your essay or an AI tool.' },
            { icon: Database, title: '2. We check real databases', text: 'Crossref, OpenAlex, Semantic Scholar and Unpaywall — never AI guesses.' },
            { icon: BadgeCheck, title: '3. Submit with confidence', text: 'Found, partial or not found — with match details and a clean citation to copy.' },
          ].map((s) => (
            <div key={s.title} className="rounded-3xl bg-white dark:bg-ink-800 border-2 border-ink-200 dark:border-ink-700 p-5 shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all">
              <div className="w-11 h-11 rounded-2xl bg-brand-50 dark:bg-brand-900/40 flex items-center justify-center mb-3">
                <s.icon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              </div>
              <p className="font-extrabold text-ink-900 dark:text-ink-100">{s.title}</p>
              <p className="text-sm text-ink-500 dark:text-ink-400 mt-1 leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      )}

      {!result && batchResults.length === 0 && !loading && (
        <>
          <div className="text-center pt-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-900 dark:text-ink-100 tracking-tight">Everything a student needs</h2>
            <p className="text-ink-500 dark:text-ink-400 mt-2">Built for essays, final-year projects and AI-generated reference lists.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { icon: ShieldCheck, title: 'Fake citation detector', text: 'Catch references invented by AI before your lecturer does.' },
              { icon: ListChecks, title: 'Whole reference list', text: 'Paste up to 20 references at once and check them all.' },
              { icon: BookOpen, title: 'Copy-ready citations', text: 'APA and BibTeX copied in one tap, from verified data.' },
              { icon: Globe, title: 'Free full text finder', text: 'See instantly if a free PDF of the paper exists.' },
              { icon: FolderOpen, title: 'Save to projects', text: 'Keep verified sources organised for each assignment.' },
              { icon: Sparkles, title: 'AI summaries', text: 'Understand a saved paper fast, in plain words.' },
            ].map((f) => (
              <div key={f.title} className="rounded-3xl bg-white dark:bg-ink-800 border-2 border-ink-200 dark:border-ink-700 p-5 shadow-soft hover:shadow-card hover:border-brand-300 dark:hover:border-brand-700 transition-all">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-500 to-emerald-500 flex items-center justify-center mb-3">
                  <f.icon className="w-5 h-5 text-white" />
                </div>
                <p className="font-extrabold text-ink-900 dark:text-ink-100">{f.title}</p>
                <p className="text-sm text-ink-500 dark:text-ink-400 mt-1 leading-relaxed">{f.text}</p>
              </div>
            ))}
          </div>
          <div className="rounded-[2rem] bg-ink-900 dark:bg-ink-800 text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <Zap className="w-8 h-8 text-emerald-400 shrink-0" />
            <div>
              <p className="text-lg font-extrabold">Used AI for your references? Check them before you submit.</p>
              <p className="text-sm text-ink-300 mt-1">AI tools invent papers that look real. One fake reference can cost you marks — checking takes seconds.</p>
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-ink-900 dark:text-ink-100">Questions</h2>
            {[
              ['Is SourceCheck free?', 'Yes. Checking, searching, projects and citations are free, with no sign-up.'],
              ['Where does the data come from?', 'Crossref, OpenAlex, Semantic Scholar and Unpaywall — real research databases, never AI guesses.'],
              ['What if my reference is not found?', 'It may be invented, mistyped, or too new. Search the title in the Find tab before using it.'],
              ['Can I check a whole reference list?', 'Yes — switch to Whole reference list and paste up to 20 references at once.'],
            ].map(([q, a]) => (
              <details key={q} className="rounded-2xl bg-white dark:bg-ink-800 border-2 border-ink-200 dark:border-ink-700 px-5 py-4">
                <summary className="font-bold text-ink-900 dark:text-ink-100 cursor-pointer">{q}</summary>
                <p className="text-sm text-ink-500 dark:text-ink-400 mt-2 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </>
      )}

      {history.length > 0 && !loading && (
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-bold text-ink-400 dark:text-ink-500 uppercase tracking-wide"><History className="w-3.5 h-3.5" /> Recent checks</p>
          <div className="flex flex-wrap gap-2">
            {history.map((h) => (
              <button key={h} onClick={() => { setBatchMode(false); setQuery(h); }} className="max-w-full truncate px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 text-ink-500 dark:text-ink-400 hover:border-brand-400 transition-colors">{h}</button>
            ))}
          </div>
        </div>
      )}

      {/* Batch results */}
      {batchMode && batchResults.length > 0 && (
        <div className="space-y-3 animate-fade-up">
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              {batchResults.filter((r) => r.status === 'found').length} found
            </span>
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
              {batchResults.filter((r) => r.status === 'partial').length} partial
            </span>
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800">
              {batchResults.filter((r) => r.status === 'not_found').length} not found — check these before you submit
            </span>
          </div>
          {batchResults.map((r, i) => {
            const c = statusConfig[r.status];
            return (
              <div key={i} className={`flex items-start gap-3 p-4 rounded-2xl border-2 ${c.bg} ${c.border}`}>
                <c.icon className={`w-5 h-5 mt-0.5 shrink-0 ${c.iconColor}`} />
                <div className="flex-1 min-w-0">
                  <p className={`font-bold text-sm ${c.titleColor}`}>{i + 1}. {c.label}</p>
                  <p className="text-sm text-ink-700 dark:text-ink-300 mt-0.5 leading-relaxed break-words">
                    {r.source ? r.source.title : r.query}
                  </p>
                  {r.source?.doi && <p className="text-xs text-ink-400 dark:text-ink-500 font-mono mt-1">DOI: {r.source.doi}</p>}
                  {r.status === 'not_found' && <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">No match in Crossref/OpenAlex. It may be invented, mistyped, or too new.</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}