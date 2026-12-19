import { Moon, Sun } from 'lucide-react';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const isDark = theme === 'dark';

  return (
    <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] transition-colors duration-150">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex items-center justify-between gap-4 sm:gap-8">
        <div className="flex items-center gap-3.5 min-w-0">
          {/* Minimal crisp schematic resistor emblem */}
          <div
            className="w-10 h-10 rounded-lg bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 28 28"
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="2" y1="14" x2="7" y2="14" />
              <rect x="7" y="9" width="14" height="10" rx="1.5" />
              <line x1="21" y1="14" x2="26" y2="14" />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-snug truncate">
              Калькулятор радіоаматора-початківця
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate mt-0.5">
              Інженерна панель для розрахунку резисторів та кольорового маркування
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}
          aria-pressed={isDark}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-3.5 sm:px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 transition-colors duration-150 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {isDark ? (
            <>
              <Sun className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Світла тема</span>
              <span className="sm:hidden">Світла</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Темна тема</span>
              <span className="sm:hidden">Темна</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
