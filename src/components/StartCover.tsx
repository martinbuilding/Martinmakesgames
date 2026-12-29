import { ArrowLeft, ArrowRight, Bookmark, ChefHat, Sparkles } from 'lucide-react';
import { EXTRA_UI } from '../data/extraStrings';
import { UI_TEXT } from '../data/i18n';
import { getLanguageMeta } from '../data/languages';
import type { Language, LocalizedPuzzle, PuzzleProgress } from '../types/puzzle';
import { countProgressMarks, formatCaseDate } from '../utils/puzzleLogic';
import { LanguagePicker } from './LanguagePicker';

interface StartCoverProps {
  language: Language;
  todayPuzzle: LocalizedPuzzle;
  todayCaseNumber: number;
  todayProgress?: PuzzleProgress;
  collectedCount: number;
  availableCount: number;
  onSelectLanguage: (lang: Language) => void;
  onPlayToday: () => void;
  onOpenArchive: () => void;
  onOpenRecipes: () => void;
  onOpenRules: () => void;
  onOpenSuggest: () => void;
}

export function StartCover({
  language,
  todayPuzzle,
  todayCaseNumber,
  todayProgress,
  collectedCount,
  availableCount,
  onSelectLanguage,
  onPlayToday,
  onOpenArchive,
  onOpenRecipes,
  onOpenRules,
  onOpenSuggest,
}: StartCoverProps) {
  const t = UI_TEXT[language];
  const ex = EXTRA_UI[language];
  const { dir } = getLanguageMeta(language);

  const hasProgress =
    countProgressMarks(todayProgress) > 0 || (todayProgress?.attempts ?? 0) > 0;
  const ctaLabel = todayProgress?.solved
    ? t.reviewTodayPuzzle
    : hasProgress
      ? t.continueTodayPuzzle
      : t.playTodayPuzzle;

  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <div className="cover-backdrop min-h-screen w-full overflow-x-clip flex flex-col text-[#2F2117]">
      <header className="w-full max-w-[960px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 min-w-0">
        <div className="inline-flex items-center gap-2 min-w-0 shrink">
          <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#DC4433] text-[#FFFFFF] flex items-center justify-center shrink-0">
            <ChefHat className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" aria-hidden="true" />
          </span>
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#2F2117] truncate">
            {t.brand}
          </span>
        </div>

        <LanguagePicker language={language} onSelect={onSelectLanguage} variant="light" />
      </header>

      <main className="flex-1 w-full max-w-[500px] mx-auto px-4 flex items-center justify-center py-6 panel-enter">
        <div className="w-full clue-card rounded-3xl p-6 sm:p-8 text-center">
          <span className="mx-auto w-14 h-14 rounded-2xl bg-[#DC4433] text-[#FFFFFF] flex items-center justify-center border-2 border-[#2F2117] warm-shadow">
            <ChefHat className="w-8 h-8 stroke-[2]" aria-hidden="true" />
          </span>

          <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[#DC4433]">
            {t.coverCaseMeta(todayCaseNumber, formatCaseDate(todayPuzzle.date, language))}
          </p>

          <h1 className="mt-1 font-display text-4xl font-bold tracking-tight text-[#2F2117]">
            {t.brand}
          </h1>

          <div className="mt-4 bg-[#FFF6DC] border-2 border-[#2F2117] rounded-2xl px-4 py-3 text-start">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#DC4433]">
              {t.todayBadge}
            </p>
            <p className="font-display text-xl font-bold text-[#2F2117] mt-0.5">
              {todayPuzzle.title}
            </p>
            <p className="text-xs sm:text-sm text-[#5C4B3B] leading-relaxed mt-1">
              {t.coverSubtitle}
            </p>
          </div>

          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              onClick={onPlayToday}
              className="w-full h-12 rounded-xl bg-[#DC4433] hover:bg-[#C63828] clue-btn inline-flex items-center justify-center gap-2 text-base font-bold text-[#FFFFFF] cursor-pointer"
            >
              <span>{ctaLabel}</span>
              <ArrowIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenRecipes}
              className="w-full h-11 rounded-xl bg-[#F1D06D] hover:bg-[#E7C254] clue-btn inline-flex items-center justify-center gap-2 text-sm font-bold text-[#2F2117] cursor-pointer"
            >
              <Bookmark className="w-4 h-4" aria-hidden="true" />
              <span className="tabular-nums">
                {t.nav.recipes} ({collectedCount}/{availableCount})
              </span>
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-bold text-[#5C4B3B]">
            <button
              type="button"
              onClick={onOpenArchive}
              className="hover:text-[#DC4433] transition-colors cursor-pointer"
            >
              {t.nav.archive}
            </button>
            <span aria-hidden="true" className="text-[#C8B89E]">
              ·
            </span>
            <button
              type="button"
              onClick={onOpenRules}
              className="hover:text-[#DC4433] transition-colors cursor-pointer"
            >
              {t.coverHowToPlay}
            </button>
            <span aria-hidden="true" className="text-[#C8B89E]">
              ·
            </span>
            <button
              type="button"
              onClick={onOpenSuggest}
              className="inline-flex items-center gap-1 hover:text-[#DC4433] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {ex.navSuggest}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
