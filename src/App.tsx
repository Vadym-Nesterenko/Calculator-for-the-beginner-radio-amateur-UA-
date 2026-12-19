import { useEffect, useState } from 'react';
import { Lightbulb, Palette } from 'lucide-react';
import { Header } from './components/Header';
import { LedResistorCalculator } from './components/LedResistorCalculator';
import { ColorCodeCalculator } from './components/ColorCodeCalculator';
import {
  resistanceToBands,
  ResistorBandSelection,
} from './data/electronics';

type ActiveTab = 'led' | 'color-code';
type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'radio-calc-theme';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [activeTab, setActiveTab] = useState<ActiveTab>('led');

  // Default resistor color code: 220 Ом ±5% (Red-Red-Brown-Gold)
  const [bandSelection, setBandSelection] = useState<ResistorBandSelection>(() =>
    resistanceToBands(220, 4),
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleInspectResistorColorCode = (ohms: number) => {
    setBandSelection(resistanceToBands(ohms, bandSelection.bandCount));
    setActiveTab('color-code');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <Header theme={theme} onToggleTheme={handleToggleTheme} />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Two-tab Navigation */}
        <nav
          aria-label="Інструменти калькулятора"
          className="mb-6 sm:mb-8"
        >
          <div
            role="tablist"
            className="inline-flex w-full sm:w-auto p-1 rounded-xl bg-slate-200/75 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            <button
              type="button"
              role="tab"
              id="tab-led"
              aria-selected={activeTab === 'led'}
              aria-controls="panel-led"
              onClick={() => setActiveTab('led')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                activeTab === 'led'
                  ? 'bg-white dark:bg-[#162033] text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Резистор для LED</span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-color-code"
              aria-selected={activeTab === 'color-code'}
              aria-controls="panel-color-code"
              onClick={() => setActiveTab('color-code')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                activeTab === 'color-code'
                  ? 'bg-white dark:bg-[#162033] text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Palette className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Кольорове маркування</span>
            </button>
          </div>
        </nav>

        {/* Active Tab Panel */}
        <div
          id="panel-led"
          role="tabpanel"
          aria-labelledby="tab-led"
          hidden={activeTab !== 'led'}
          className={activeTab === 'led' ? 'block' : 'hidden'}
        >
          <LedResistorCalculator
            onInspectResistorColorCode={handleInspectResistorColorCode}
          />
        </div>

        <div
          id="panel-color-code"
          role="tabpanel"
          aria-labelledby="tab-color-code"
          hidden={activeTab !== 'color-code'}
          className={activeTab === 'color-code' ? 'block' : 'hidden'}
        >
          <ColorCodeCalculator
            selection={bandSelection}
            onChangeSelection={setBandSelection}
          />
        </div>
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Калькулятор радіоаматора-початківця</span>
          <span>Стандартний ряд E24 · IEC 60062</span>
        </div>
      </footer>
    </div>
  );
}
