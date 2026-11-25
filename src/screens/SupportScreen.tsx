import { Heart, ExternalLink, Info, Coffee } from 'lucide-react';

export default function SupportScreen() {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="text-center pt-4 pb-2">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_8px_32px_-8px_rgba(244,63,94,0.4)] mb-4 animate-scale-in">
          <Heart className="w-8 h-8 text-white" fill="currentColor" />
        </div>
        <h1 className="text-3xl font-extrabold text-ink-900 dark:text-ink-100 tracking-tight">Support this project</h1>
        <p className="text-base text-ink-500 dark:text-ink-400 mt-2 max-w-md mx-auto leading-relaxed">
          SourceCheck is 100% free for students, everywhere. Your support keeps it running.
        </p>
      </div>

      {/* Why support */}
      <div className="bg-white dark:bg-ink-800 border-2 border-ink-200 dark:border-ink-700 rounded-2xl p-6 shadow-soft animate-fade-up">
        <h2 className="text-lg font-bold text-ink-900 dark:text-ink-100 mb-3">Why your support matters</h2>
        <p className="text-sm text-ink-600 dark:text-ink-300 leading-relaxed">
          SourceCheck helps students and researchers worldwide find real sources, avoid AI-invented
          citations, and access free legal research — on slow internet and low-end phones. It costs
          nothing to use, but servers and AI summaries have small costs. Your support keeps it free
          for everyone, everywhere.
        </p>
        <ul className="text-sm text-ink-600 dark:text-ink-300 space-y-2 mt-4">
          {[
            'No ads, no paywalls, no selling user data — ever.',
            'Every donation goes toward server costs and AI summary limits.',
            'Even $2 or the price of a coffee makes a difference.',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Buy Me a Coffee */}
      <div className="bg-white dark:bg-ink-800 border-2 border-ink-200 dark:border-ink-700 rounded-2xl p-6 shadow-soft hover:shadow-card transition-shadow animate-fade-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center shrink-0 border border-amber-200 dark:border-amber-800">
            <Coffee className="w-6 h-6 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-ink-900 dark:text-ink-100">Buy Me a Coffee</h2>
            <p className="text-sm text-ink-500 dark:text-ink-400 mt-1 mb-4 leading-relaxed">
              A quick and easy way to support SourceCheck. Works worldwide with cards, Apple Pay, and Google Pay — no account needed.
            </p>
            <a
              href="https://www.buymeacoffee.com/your-username"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#ffdd00] text-ink-900 font-bold text-sm hover:opacity-90 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-soft"
            >
              <ExternalLink className="w-4 h-4" /> Buy me a coffee
            </a>
          </div>
        </div>
      </div>

      {/* BMC page setup hint */}
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-5 animate-fade-up" style={{ animationDelay: '0.15s' }}>
        <p className="text-sm text-amber-800 dark:text-amber-300 leading-relaxed">
          <strong className="font-bold">Setting up your Buy Me a Coffee page:</strong> After you create your account at buymeacoffee.com,
          fill in your page name, a short description, and your website or social link. Then replace
          the link above with your page URL (it looks like
          <span className="font-mono text-xs"> buymeacoffee.com/yourname</span>).
        </p>
      </div>

      <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-ink-50 dark:bg-ink-800/50 text-ink-500 dark:text-ink-400 text-sm border border-ink-200 dark:border-ink-700 animate-fade-up" style={{ animationDelay: '0.2s' }}>
        <Info className="w-5 h-5 mt-0.5 shrink-0 text-ink-400 dark:text-ink-500" />
        <span className="leading-relaxed">
          SourceCheck is not a registered non-profit. Donations are voluntary and non-refundable
          support for the project's running costs.
        </span>
      </div>
    </div>
  );
}
