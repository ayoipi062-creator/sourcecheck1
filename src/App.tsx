import { useEffect, useState, useCallback, useMemo } from 'react';
import { ShieldCheck, Search, FolderOpen, Heart, BookOpen, GraduationCap, Sun, Moon } from 'lucide-react';
import CheckScreen from '@/screens/CheckScreen';
import SearchScreen from '@/screens/SearchScreen';
import ProjectsScreen from '@/screens/ProjectsScreen';
import SupportScreen from '@/screens/SupportScreen';
import LearnScreen from '@/screens/LearnScreen';

type Route = 'check' | 'search' | 'projects' | 'support' | 'project' | 'learn';

function parseHash(): { route: Route; param?: string } {
  const h = window.location.hash.replace(/^#\/?/, '');
  const [name, param] = h.split('/');
  if (name === 'search') return { route: 'search' };
  if (name === 'projects' && param) return { route: 'project', param };
  if (name === 'projects') return { route: 'projects' };
  if (name === 'support') return { route: 'support' };
  if (name === 'learn') return { route: 'learn' };
  return { route: 'check' };
}

type Theme = 'light' | 'dark';

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  const stored = localStorage.getItem('sc-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [nav, setNav] = useState(parseHash());
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('sc-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onHash = () => {
      setNav(parseHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrolled(window.scrollY > 8);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = useCallback((route: Route, param?: string) => {
    window.location.hash = param ? `/${route}/${param}` : `/${route}`;
  }, []);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'light' ? 'dark' : 'light')), []);

  const links: { route: Route; label: string; icon: typeof ShieldCheck }[] = useMemo(() => [
    { route: 'check', label: 'Check', icon: ShieldCheck },
    { route: 'search', label: 'Find', icon: Search },
    { route: 'projects', label: 'My projects', icon: FolderOpen },
    { route: 'learn', label: 'Learn', icon: GraduationCap },
  ], []);

  const current = links.find((l) => l.route === nav.route)?.route ?? null;

  return (
    <div className="min-h-screen bg-ink-50 dark:bg-ink-900 text-ink-900 dark:text-ink-100 flex flex-col transition-colors duration-300">
      {/* Top bar */}
      <header
        className={`sticky top-0 z-30 transition-all duration-300 ${
          scrolled
            ? 'bg-white/85 dark:bg-ink-900/85 backdrop-blur-xl border-b border-ink-200/60 dark:border-ink-700/60 shadow-soft'
            : 'bg-white/60 dark:bg-ink-900/60 backdrop-blur-md border-b border-transparent'
        }`}
      >
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center gap-3">
          <button
            onClick={() => go('check')}
            className="flex items-center gap-2 font-extrabold text-lg text-brand-700 dark:text-brand-400 shrink-0 group"
            aria-label="SourceCheck home"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="tracking-tight">SourceCheck</span>
          </button>
          <nav className="flex items-center gap-1 ml-auto">
            {links.map((l) => {
              const Icon = l.icon;
              const active = current === l.route;
              return (
                <button
                  key={l.route}
                  onClick={() => go(l.route)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-brand-100 dark:bg-brand-900/50 text-brand-800 dark:text-brand-300 shadow-soft'
                      : 'text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-700 dark:hover:text-ink-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 transition-transform ${active ? 'scale-110' : ''}`} />
                  <span className="hidden sm:inline">{l.label}</span>
                </button>
              );
            })}
            <button
              onClick={() => go('support')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold ml-1 transition-all duration-200 ${
                nav.route === 'support'
                  ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400 shadow-soft'
                  : 'text-rose-500 dark:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-600 dark:hover:text-rose-400'
              }`}
            >
              <Heart className={`w-4 h-4 transition-transform ${nav.route === 'support' ? 'scale-110' : ''}`} fill={nav.route === 'support' ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">Support</span>
            </button>
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="flex items-center justify-center w-9 h-9 rounded-xl text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 transition-all duration-200 ml-0.5"
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8">
        <div key={nav.route + (nav.param ?? '')} className="animate-fade-up">
          {nav.route === 'check' && <CheckScreen />}
          {nav.route === 'search' && <SearchScreen />}
          {nav.route === 'projects' && <ProjectsScreen />}
          {nav.route === 'project' && nav.param && <ProjectsScreen projectId={nav.param} />}
          {nav.route === 'learn' && <LearnScreen />}
          {nav.route === 'support' && <SupportScreen />}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-ink-200/60 dark:border-ink-700/60 bg-white/50 dark:bg-ink-900/50 backdrop-blur-sm transition-colors duration-300">
        <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-ink-400 dark:text-ink-500">
            <BookOpen className="w-4 h-4 text-brand-500" />
            <span>Citations from verified databases — never from AI guesses.</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-ink-400 dark:text-ink-500">
            <span>Free for students, everywhere.</span>
            <a href="https://github.com/ayoipi062-creator/sourcecheck1" target="_blank" rel="noopener noreferrer" className="font-medium hover:text-brand-600 dark:hover:text-brand-400 transition-colors">GitHub</a>
            <a href="#/learn" className="font-medium hover:text-brand-600 dark:hover:text-brand-400 transition-colors">How it works</a>
            <a
              href="#/support"
              className="inline-flex items-center gap-1 text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 font-medium transition-colors"
            >
              <Heart className="w-3.5 h-3.5" fill="currentColor" /> Support us
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
