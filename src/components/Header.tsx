import { BarChart2, BookOpen, ChefHat, HelpCircle, Sparkles } from 'lucide-react';
import { EXTRA_UI } from '../data/extraStrings';
import { UI_TEXT } from '../data/i18n';
import type { AppView, Language } from '../types/puzzle';
import { LanguagePicker } from './LanguagePicker';

interface HeaderProps {
  activeView: AppView;
  language: Language;
  onNavigate: (view: AppView) => void;
  onSelectLanguage: (lang: Language) => void;
}

export function Header({ activeView, language, onNavigate, onSelectLanguage }: HeaderProps) {
  const t = UI_TEXT[language];
  const ex = EXTRA_UI[language];

  const items: { id: Exclude<AppView, 'cover' | 'today'>; label: string; icon: typeof HelpCircle }[] = [
    { id: 'rules', label: t.nav.rules, icon: HelpCircle },
    { id: 'archive', label: t.nav.archive, icon: BarChart2 },
    { id: 'recipes', label: t.nav.recipes, icon: BookOpen },
    { id: 'suggest', label: ex.navSuggest, icon: Sparkles },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FDF8EC]/95 backdrop-blur-xs border-b-2 border-[#2F2117]/15">
      <div className="max-w-[1060px] mx-auto px-2.5 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-2 min-w-0">
        {/* Tomato-red Chef Hat icon + bold serif Kitchen Clue wordmark matching screenshots */}
        <button
          type="button"
          onClick={() => onNavigate(activeView === 'today' ? 'cover' : 'today')}
          className="inline-flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC4433] rounded-xl"
        >
          <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#DC4433] text-[#FFFFFF] flex items-center justify-center shrink-0">
            <ChefHat className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" aria-hidden="true" />
          </span>
          <span className="font-display text-[15px] sm:text-2xl font-bold tracking-tight text-[#2F2117] whitespace-nowrap truncate">
            {t.brand}
          </span>
        </button>

        {/* Outlined tactile icon buttons matching screenshots + compact language picker */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {items.map(({ id, label, icon: Icon }) => {
            const active = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(active ? 'today' : id)}
                aria-label={label}
                aria-pressed={active}
                title={label}
                className={`w-8 h-8 sm:w-9 sm:h-9 md:w-auto md:px-2.5 rounded-lg sm:rounded-xl clue-btn inline-flex items-center justify-center gap-1.5 text-xs font-bold shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#F1D06D] text-[#2F2117]'
                    : 'bg-[#FFFEFA] text-[#2F2117] hover:bg-[#FAF3E3]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                <span className="hidden md:inline whitespace-nowrap">{label}</span>
              </button>
            );
          })}

          <LanguagePicker language={language} onSelect={onSelectLanguage} variant="light" />
        </div>
      </div>
    </header>
  );
}
