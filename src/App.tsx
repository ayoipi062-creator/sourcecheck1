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
  return 'light'; // Style B light is the default; dark remains a user toggle
}

export default function App() {
  const [nav, setNav] = useState(parseHash());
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
    <div className="min-h-screen bg-[#f6f8f7] dark:bg-ink-900 text-ink-900 dark:text-ink-100 lg:flex transition-colors duration-300">
      {/* Sidebar (desktop) / top bar (mobile) — Style B light clean */}
      <aside className="lg:sticky lg:top-0 lg:h-screen lg:w-64 shrink-0 bg-white dark:bg-ink-900 border-b lg:border-b-0 lg:border-r border-ink-200 dark:border-ink-700 flex lg:flex-col">
        <div className="flex lg:flex-col items-center lg:items-stretch gap-2 lg:gap-0 px-4 lg:px-5 h-16 lg:h-auto lg:py-6 w-full">
          <button onClick={() => go('check')} className="flex items-center gap-2.5 shrink-0 text-left" aria-label="SourceCheck home">
            <span className="w-9 h-9 rounded-lg bg-brand-700 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </span>
            <span>
              <span className="block font-extrabold text-[17px] leading-tight tracking-tight text-ink-900 dark:text-ink-100">SourceCheck</span>
              <span className="hidden lg:block text-xs text-ink-500 dark:text-ink-400">Verify references</span>
            </span>
          </button>
          <nav className="flex lg:flex-col items-center lg:items-stretch gap-1 ml-auto lg:ml-0 lg:mt-8" aria-label="Main">
            {links.map((l) => {
              const Icon = l.icon;
              const active = current === l.route;
              return (
                <button key={l.route} onClick={() => go(l.route)} aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-2.5 px-3 py-2 lg:py-2.5 rounded-lg text-sm font-semibold transition-colors ${active ? 'bg-brand-50 dark:bg-brand-900/40 text-brand-800 dark:text-brand-300 lg:border-l-[3px] lg:border-brand-700 lg:rounded-l-none' : 'text-ink-600 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-ink-100'}`}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">{l.label}</span>
                </button>
              );
            })}
            <button onClick={() => go('support')}
              className={`flex items-center gap-2.5 px-3 py-2 lg:py-2.5 rounded-lg text-sm font-semibold transition-colors ${nav.route === 'support' ? 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400' : 'text-ink-600 dark:text-ink-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-600'}`}>
              <Heart className="w-4 h-4 shrink-0" fill={nav.route === 'support' ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">Support</span>
            </button>
          </nav>
          <div className="hidden lg:block mt-auto pt-6 border-t border-ink-100 dark:border-ink-800">
            <p className="text-xs leading-relaxed text-ink-500 dark:text-ink-400">Citations from verified databases — never from AI guesses. Free for students, everywhere.</p>
            <button onClick={toggleTheme} className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-ink-500 dark:text-ink-400 hover:text-brand-700 dark:hover:text-brand-300" aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />} {theme === 'light' ? 'Dark mode' : 'Light mode'}
            </button>
          </div>
          <button onClick={toggleTheme} className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800" aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-8 py-8 lg:py-12">
          <div key={nav.route + (nav.param ?? '')} className="animate-fade-up">
            {nav.route === 'check' && <CheckScreen />}
            {nav.route === 'search' && <SearchScreen />}
            {nav.route === 'projects' && <ProjectsScreen />}
            {nav.route === 'project' && nav.param && <ProjectsScreen projectId={nav.param} />}
            {nav.route === 'learn' && <LearnScreen />}
            {nav.route === 'support' && <SupportScreen />}
          </div>
        </main>
        <footer className="border-t border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900">
          <div className="max-w-4xl mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-500 dark:text-ink-400">
            <span>SourceCheck — checked against Crossref + OpenAlex.</span>
            <a href="#/support" className="inline-flex items-center gap-1 text-rose-500 hover:text-rose-600 font-medium"><Heart className="w-3.5 h-3.5" fill="currentColor" /> Support us</a>
          </div>
        </footer>
      </div>
    </div>
  );
}
