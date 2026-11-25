import { ExternalLink, Lock, CheckCircle2 } from 'lucide-react';
import type { VerifiedSource } from '@/lib/types';

interface Props {
  source: VerifiedSource;
  compact?: boolean;
}

export default function SourceCard({ source, compact }: Props) {
  const link = source.openAccessUrl || source.url;

  return (
    <div className="rounded-2xl border-2 border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 p-5 shadow-soft hover:shadow-card transition-shadow">
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-ink-900 dark:text-ink-100 leading-snug">{source.title}</h3>
          {source.authors.length > 0 && (
            <p className="text-sm text-ink-500 dark:text-ink-400 mt-1">
              {source.authors.slice(0, 5).join(', ')}
              {source.authors.length > 5 && ' et al.'}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-ink-400 dark:text-ink-500">
            {source.year && <span className="font-medium">{source.year}</span>}
            {source.journal && <span className="italic">{source.journal}</span>}
            {source.publisher && <span>{source.publisher}</span>}
          </div>
        </div>
      </div>

      {!compact && source.abstract && (
        <p className="text-sm text-ink-600 dark:text-ink-300 mt-3 line-clamp-3 leading-relaxed">{source.abstract}</p>
      )}

      <div className="flex flex-wrap items-center gap-2 mt-3">
        {source.isOpenAccess ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> Free full text
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            <Lock className="w-3 h-3" /> May be paywalled
          </span>
        )}
        {source.sources.map((s) => (
          <span key={s} className="px-2 py-1 rounded-full text-xs font-semibold bg-ink-100 dark:bg-ink-700 text-ink-500 dark:text-ink-400 uppercase tracking-wide">
            {s}
          </span>
        ))}
        {source.doi && (
          <span className="text-xs text-ink-400 dark:text-ink-500 font-mono truncate">DOI: {source.doi}</span>
        )}
      </div>

      {link && (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 dark:text-brand-400 hover:text-brand-800 dark:hover:text-brand-300 transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          Open source
        </a>
      )}
    </div>
  );
}
