import { useState } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  Search,
  FolderOpen,
  FileText,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lightbulb,
  Quote,
  Sparkles,
} from 'lucide-react';

type Step = {
  id: number;
  title: string;
  icon: typeof ShieldCheck;
  summary: string;
  content: { heading: string; body: string }[];
  tip?: string;
};

const steps: Step[] = [
  {
    id: 1,
    title: 'Why references matter',
    icon: Lightbulb,
    summary: 'Understand why citing your sources is the backbone of good research.',
    content: [
      {
        heading: 'What is a reference?',
        body: 'A reference is a note that tells the reader exactly where you found a piece of information — a book, a journal article, a website, or a report. It typically includes the author\'s name, the year of publication, the title of the work, and where it was published.',
      },
      {
        heading: 'Why you need them',
        body: 'References prove that your arguments are built on real evidence, not just opinion. They let your reader check your sources, they give credit to the original authors (avoiding plagiarism), and they show that you\'ve done genuine research rather than making things up.',
      },
      {
        heading: 'The AI problem',
        body: 'Tools like ChatGPT can sometimes invent fake references — citations that look real but point to articles that don\'t exist. This is one of the biggest risks for students today. SourceCheck helps you catch these fake citations before you submit your work.',
      },
    ],
    tip: 'A real reference can be verified. If you can\'t find it in a database, it probably doesn\'t exist.',
  },
  {
    id: 2,
    title: 'Check a reference',
    icon: ShieldCheck,
    summary: 'Verify whether a citation is real before you use it in your work.',
    content: [
      {
        heading: 'Go to the Check tab',
        body: 'Click "Check" at the top of the page. This is where you verify whether a reference actually exists in real research databases.',
      },
      {
        heading: 'Paste your reference',
        body: 'Copy the full citation — or just the title, or the DOI (a number like 10.1234/abc123) — and paste it into the text box. You can paste anything: a full APA citation, just an article title, or a DOI link.',
      },
      {
        heading: 'Read the result',
        body: 'SourceCheck searches Crossref and OpenAlex — two of the largest free research databases — and gives you one of three answers:',
      },
      {
        heading: 'What the results mean',
        body: 'A green "Found" stamp means the reference exists in a real database. An orange "Partially matches" stamp means something similar exists but details may be off. A red "Not found" stamp means no match was found — the reference may be invented by AI, mistyped, or too new to be indexed.',
      },
    ],
    tip: 'If you get "Not found", try searching just the title in the Find tab — sometimes the citation has a small error but the article is real.',
  },
  {
    id: 3,
    title: 'Find open-access sources',
    icon: Search,
    summary: 'Search for free, legal full-text sources on any topic.',
    content: [
      {
        heading: 'Go to the Find tab',
        body: 'Click "Find" at the top of the page. This searches OpenAlex, DOAJ, and CORE — three databases that index millions of research papers, many of which are available for free.',
      },
      {
        heading: 'Search by topic',
        body: 'Type a topic like "climate change adaptation agriculture" or "mobile learning in education" and press Enter. Use specific keywords for better results — two to four words work best.',
      },
      {
        heading: 'Free full text first',
        body: 'Results with a green "Free full text" badge mean you can read the entire paper for free, legally. Papers with an amber "May be paywalled" badge might require a subscription — your university or local library may have access.',
      },
      {
        heading: 'Open and read',
        body: 'Click "Open source" on any result to go directly to the full paper. Read the abstract first to decide if it\'s relevant to your work before reading the full text.',
      },
    ],
    tip: 'Start with 3–5 relevant sources for a typical essay. For a thesis or research paper, aim for 15–30.',
  },
  {
    id: 4,
    title: 'Save sources to projects',
    icon: FolderOpen,
    summary: 'Organize your sources into projects so you can find them later.',
    content: [
      {
        heading: 'Create a project',
        body: 'Go to "My projects" and click "New". Give it a name like "Climate thesis" or "Week 5 assignment". You can create as many projects as you need.',
      },
      {
        heading: 'Save sources',
        body: 'Whenever you find a good source — from Check or Find — click the "Save to project" button. Choose an existing project or create a new one right there.',
      },
      {
        heading: 'Add notes',
        body: 'Inside each saved source, you\'ll find a notes box. Write down why this source is useful, what page the key quote is on, or how it connects to your argument. Notes are stored on your device and work offline.',
      },
      {
        heading: 'Everything is on your device',
        body: 'Your projects and notes are stored in your browser — they work without internet, and they never leave your phone. No account needed.',
      },
    ],
    tip: 'Name projects by assignment or topic, not by date. "Climate thesis" is easier to find than "November stuff".',
  },
  {
    id: 5,
    title: 'Make a citation',
    icon: FileText,
    summary: 'Generate a correctly formatted citation in APA, MLA, or Chicago style.',
    content: [
      {
        heading: 'Open the citation maker',
        body: 'Inside any saved source, click "Make a citation". This opens a tool that generates a citation using the verified data from the database — never from AI.',
      },
      {
        heading: 'Choose your style',
        body: 'Click APA, MLA, or Chicago. Your university usually tells you which style to use. If you\'re not sure, ask your lecturer or check your course handbook.',
      },
      {
        heading: 'Copy it',
        body: 'Click "Copy citation" to copy the formatted citation to your clipboard. Then paste it into your document\'s reference list.',
      },
      {
        heading: 'Always double-check',
        body: 'The citation is generated from real database data, but formatting rules vary between universities. Compare it against your university\'s style guide to make sure it matches exactly.',
      },
    ],
    tip: 'Citations from SourceCheck use verified data only — but always check your university\'s exact formatting requirements.',
  },
  {
    id: 6,
    title: 'Use AI summaries wisely',
    icon: Sparkles,
    summary: 'Get a quick plain-language summary of a source — and know its limits.',
    content: [
      {
        heading: 'What it does',
        body: 'The AI summary button gives you a short, plain-language overview of a source — what it\'s about, its main findings, and why it matters. It\'s helpful for quickly deciding if a source is worth reading in full.',
      },
      {
        heading: 'What it does NOT do',
        body: 'The summary is not a replacement for reading the actual paper. It cannot capture nuance, methodology details, or the full argument. Never cite the AI summary — always cite the original source.',
      },
      {
        heading: 'The daily limit',
        body: 'AI summaries are limited to 5 per day per device to keep costs sustainable. If you run out, they reset the next day.',
      },
      {
        heading: 'Always verify',
        body: 'AI can sometimes get things wrong. The summary is a starting point — always check claims against the original source before using them in your work.',
      },
    ],
    tip: 'Use AI summaries to decide which sources are worth reading — not as a replacement for reading them.',
  },
];

export default function LearnScreen() {
  const [activeStep, setActiveStep] = useState(1);
  const step = steps.find((s) => s.id === activeStep)!;
  const isFirst = activeStep === 1;
  const isLast = activeStep === steps.length;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="text-center pt-4 pb-2">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-700 shadow-glow mb-4 animate-scale-in">
          <GraduationCap className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-ink-900 dark:text-ink-100 tracking-tight">
          Learn how to use SourceCheck
        </h1>
        <p className="text-base text-ink-500 dark:text-ink-400 mt-2 max-w-md mx-auto leading-relaxed">
          New to referencing and research? Start here. Six short lessons — under 5 minutes each.
        </p>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-2">
        {steps.map((s) => {
          const done = s.id < activeStep;
          const current = s.id === activeStep;
          return (
            <button
              key={s.id}
              onClick={() => setActiveStep(s.id)}
              className={`flex-1 h-2 rounded-full transition-all duration-300 ${
                current
                  ? 'bg-brand-600 dark:bg-brand-500'
                  : done
                    ? 'bg-brand-400 dark:bg-brand-700'
                    : 'bg-ink-200 dark:bg-ink-700'
              }`}
              aria-label={`Go to step ${s.id}: ${s.title}`}
            />
          );
        })}
      </div>

      {/* Step list (clickable) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {steps.map((s) => {
          const Icon = s.icon;
          const active = s.id === activeStep;
          const done = s.id < activeStep;
          return (
            <button
              key={s.id}
              onClick={() => setActiveStep(s.id)}
              className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all duration-200 ${
                active
                  ? 'border-brand-500 dark:border-brand-500 bg-brand-50 dark:bg-brand-900/30 shadow-soft'
                  : done
                    ? 'border-brand-200 dark:border-brand-800 bg-brand-50/50 dark:bg-brand-900/20 hover:border-brand-300'
                    : 'border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 hover:border-ink-300 dark:hover:border-ink-600'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                active
                  ? 'bg-brand-600 text-white'
                  : done
                    ? 'bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300'
                    : 'bg-ink-100 dark:bg-ink-700 text-ink-400 dark:text-ink-500'
              }`}>
                {done ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>
              <span className={`text-xs font-bold leading-tight ${
                active ? 'text-brand-800 dark:text-brand-300' : done ? 'text-brand-700 dark:text-brand-400' : 'text-ink-500 dark:text-ink-400'
              }`}>
                {s.id}. {s.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active step content */}
      <div key={activeStep} className="bg-white dark:bg-ink-800 border-2 border-ink-200 dark:border-ink-700 rounded-2xl shadow-soft overflow-hidden animate-fade-up">
        {/* Header */}
        <div className="p-6 bg-gradient-to-br from-brand-50/80 dark:from-brand-900/20 to-transparent border-b border-ink-100 dark:border-ink-700">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shrink-0 shadow-glow">
              <step.icon className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wide mb-1">
                Lesson {activeStep} of {steps.length}
              </p>
              <h2 className="text-xl font-extrabold text-ink-900 dark:text-ink-100 tracking-tight">{step.title}</h2>
              <p className="text-sm text-ink-500 dark:text-ink-400 mt-1 leading-relaxed">{step.summary}</p>
            </div>
          </div>
        </div>

        {/* Content sections */}
        <div className="p-6 space-y-5">
          {step.content.map((section, i) => (
            <div key={i} className="animate-fade-up" style={{ animationDelay: `${i * 0.08}s` }}>
              <h3 className="font-bold text-ink-800 dark:text-ink-200 text-sm mb-1.5 flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300 text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                {section.heading}
              </h3>
              <p className="text-sm text-ink-600 dark:text-ink-400 leading-relaxed pl-7">{section.body}</p>
            </div>
          ))}
        </div>

        {/* Tip box */}
        {step.tip && (
          <div className="mx-6 mb-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 flex items-start gap-2.5 animate-fade-up" style={{ animationDelay: '0.3s' }}>
            <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-0.5">Quick tip</p>
              <p className="text-sm text-amber-800 dark:text-amber-300 leading-relaxed">{step.tip}</p>
            </div>
          </div>
        )}

        {/* Example box for step 2 */}
        {activeStep === 2 && (
          <div className="mx-6 mb-6 space-y-3 animate-fade-up" style={{ animationDelay: '0.35s' }}>
            <p className="text-xs font-bold text-ink-400 dark:text-ink-500 uppercase tracking-wide">Examples of what to paste</p>
            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-ink-50 dark:bg-ink-900 border border-ink-200 dark:border-ink-700">
                <p className="text-xs font-bold text-ink-400 dark:text-ink-500 mb-1">Full citation</p>
                <p className="text-sm text-ink-600 dark:text-ink-300 font-serif">Smith, J. (2023). The impact of mobile learning in education. Journal of Educational Technology, 15(2), 45–62.</p>
              </div>
              <div className="p-3 rounded-xl bg-ink-50 dark:bg-ink-900 border border-ink-200 dark:border-ink-700">
                <p className="text-xs font-bold text-ink-400 dark:text-ink-500 mb-1">Just a title</p>
                <p className="text-sm text-ink-600 dark:text-ink-300 font-serif">The impact of mobile learning in education</p>
              </div>
              <div className="p-3 rounded-xl bg-ink-50 dark:bg-ink-900 border border-ink-200 dark:border-ink-700">
                <p className="text-xs font-bold text-ink-400 dark:text-ink-500 mb-1">A DOI</p>
                <p className="text-sm text-ink-600 dark:text-ink-300 font-mono">10.1234/abc123</p>
              </div>
            </div>
          </div>
        )}

        {/* Result examples for step 2 */}
        {activeStep === 2 && (
          <div className="mx-6 mb-6 space-y-2 animate-fade-up" style={{ animationDelay: '0.4s' }}>
            <p className="text-xs font-bold text-ink-400 dark:text-ink-500 uppercase tracking-wide">What you'll see</p>
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-300 dark:border-emerald-700">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-sm text-emerald-900 dark:text-emerald-300">Found</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-400">The reference exists in a real database.</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <div>
                <p className="font-bold text-sm text-amber-900 dark:text-amber-300">Partially matches</p>
                <p className="text-xs text-amber-700 dark:text-amber-400">Something similar exists — check the details.</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700">
              <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
              <div>
                <p className="font-bold text-sm text-red-900 dark:text-red-300">Not found</p>
                <p className="text-xs text-red-700 dark:text-red-400">No match found — it may be fake or mistyped.</p>
              </div>
            </div>
          </div>
        )}

        {/* Citation example for step 5 */}
        {activeStep === 5 && (
          <div className="mx-6 mb-6 space-y-3 animate-fade-up" style={{ animationDelay: '0.35s' }}>
            <p className="text-xs font-bold text-ink-400 dark:text-ink-500 uppercase tracking-wide">Same source, three styles</p>
            {[
              { style: 'APA', text: 'Smith, J. (2023). The impact of mobile learning in education. Journal of Educational Technology, 15(2), 45–62.' },
              { style: 'MLA', text: 'Smith, John. "The Impact of Mobile Learning in Education." Journal of Educational Technology, vol. 15, no. 2, 2023, pp. 45–62.' },
              { style: 'Chicago', text: 'Smith, John. "The Impact of Mobile Learning in Education." Journal of Educational Technology 15, no. 2 (2023): 45–62.' },
            ].map((ex) => (
              <div key={ex.style} className="p-3 rounded-xl bg-ink-50 dark:bg-ink-900 border border-ink-200 dark:border-ink-700">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-brand-600 text-white text-xs font-bold">{ex.style}</span>
                  <Quote className="w-3.5 h-3.5 text-ink-300 dark:text-ink-600" />
                </div>
                <p className="text-sm text-ink-700 dark:text-ink-300 font-serif leading-relaxed">{ex.text}</p>
              </div>
            ))}
          </div>
        )}

        {/* Navigation */}
        <div className="p-5 border-t border-ink-100 dark:border-ink-700 flex items-center justify-between gap-3 bg-ink-50/30 dark:bg-ink-900/30">
          <button
            onClick={() => !isFirst && setActiveStep(activeStep - 1)}
            disabled={isFirst}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-700 disabled:opacity-30 disabled:hover:bg-transparent transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4" /> Previous
          </button>
          <span className="text-xs font-semibold text-ink-400 dark:text-ink-500">
            {activeStep} / {steps.length}
          </span>
          {isLast ? (
            <a
              href="#/check"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lift hover:shadow-glow transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              <ShieldCheck className="w-4 h-4" /> Start checking
            </a>
          ) : (
            <button
              onClick={() => setActiveStep(activeStep + 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lift hover:shadow-glow transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Quick reference card */}
      {activeStep === 6 && (
        <div className="bg-white dark:bg-ink-800 border-2 border-ink-200 dark:border-ink-700 rounded-2xl p-6 shadow-soft animate-fade-up" style={{ animationDelay: '0.3s' }}>
          <h3 className="font-bold text-ink-900 dark:text-ink-100 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-brand-600 dark:text-brand-400" /> Quick reference: the whole workflow
          </h3>
          <div className="space-y-3">
            {[
              { icon: ShieldCheck, text: 'Check every reference before you use it' },
              { icon: Search, text: 'Find free, real sources on your topic' },
              { icon: FolderOpen, text: 'Save sources to a project and take notes' },
              { icon: FileText, text: 'Generate a citation in your required style' },
              { icon: Sparkles, text: 'Use AI summaries to screen sources — not replace reading' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center shrink-0 border border-brand-200 dark:border-brand-800">
                  <item.icon className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                </div>
                <span className="text-sm text-ink-700 dark:text-ink-300 font-medium">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
