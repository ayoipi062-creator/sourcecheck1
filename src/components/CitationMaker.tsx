import { useState } from 'react';
import { Copy, Check, FileText } from 'lucide-react';
import type { VerifiedSource, CitationStyle } from '@/lib/types';
import { formatCitation } from '@/lib/cite';

interface Props {
  source: VerifiedSource;
}

export default function CitationMaker({ source }: Props) {
  const [style, setStyle] = useState<CitationStyle>('apa');
  const [copied, setCopied] = useState(false);

  const citation = formatCitation(source, style);

  function copy() {
    navigator.clipboard.writeText(citation).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const styles: { id: CitationStyle; label: string }[] = [
    { id: 'apa', label: 'APA' },
    { id: 'mla', label: 'MLA' },
    { id: 'chicago', label: 'Chicago' },
    { id: 'harvard', label: 'Harvard' },
    { id: 'vancouver', label: 'Vancouver' },
  ];

  return (
    <div className="rounded-xl border border-ink-200 dark:border-ink-700 p-4 bg-ink-50/50 dark:bg-ink-900/50">
      <div className="flex items-center gap-2 mb-3">
        <FileText className="w-4 h-4 text-ink-400 dark:text-ink-500" />
        <span className="text-sm font-bold text-ink-700 dark:text-ink-200">Citation</span>
        <div className="ml-auto flex flex-wrap gap-1 justify-end">
          {styles.map((s) => (
            <button
              key={s.id}
              onClick={() => setStyle(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                style === s.id
                  ? 'bg-brand-600 text-white shadow-soft'
                  : 'bg-white dark:bg-ink-800 text-ink-500 dark:text-ink-400 border border-ink-200 dark:border-ink-700 hover:border-ink-300 dark:hover:border-ink-600'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <p className="text-sm text-ink-800 dark:text-ink-200 leading-relaxed font-serif">{citation}</p>
      <button
        onClick={copy}
        className={`mt-3 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition-all duration-200 ${
          copied
            ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
            : 'text-brand-700 dark:text-brand-400 hover:text-brand-800 dark:hover:text-brand-300 hover:bg-brand-50 dark:hover:bg-brand-900/30'
        }`}
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? 'Copied!' : 'Copy citation'}
      </button>
    </div>
  );
}
