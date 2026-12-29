import { CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { EXTRA_UI } from '../data/extraStrings';
import { UI_TEXT } from '../data/i18n';
import type { Language, PlayerStats, PuzzleProgress } from '../types/puzzle';
import {
  countProgressMarks,
  formatDuration,
  formatShortDate,
  getAvailablePuzzles,
  getCaseNumber,
  getTimeUntilMidnight,
  getTodayIso,
  localizePuzzle,
} from '../utils/puzzleLogic';

interface ArchiveViewProps {
  language: Language;
  activeDate: string;
  progressMap: Record<string, PuzzleProgress>;
  stats: PlayerStats;
  onSelectCase: (date: string) => void;
  onOpenSuggest: () => void;
}

type ArchiveFilter = 'all' | 'solved' | 'unsolved';

export function ArchiveView({
  language,
  activeDate,
  progressMap,
  stats,
  onSelectCase,
  onOpenSuggest,
}: ArchiveViewProps) {
  const t = UI_TEXT[language];
  const ex = EXTRA_UI[language];
  const [filter, setFilter] = useState<ArchiveFilter>('all');
  const todayIso = getTodayIso();
  const availablePuzzles = getAvailablePuzzles();
  const countdown = getTimeUntilMidnight();

  const filtered = availablePuzzles.filter((p) => {
    const solved = Boolean(progressMap[p.date]?.solved);
    if (filter === 'solved') return solved;
    if (filter === 'unsolved') return !solved;
    return true;
  });

  return (
    <div className="space-y-8 panel-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5D9C3] pb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D241C] tracking-tight">
            {t.archiveTitle}
          </h1>
          <p className="mt-2 text-[15px] text-[#685849] max-w-[58ch]">
            {t.archiveSubtitle}
          </p>
        </div>

        {/* Interactive Filter Tabs */}
        <div
          role="group"
          aria-label="Filter cases"
          className="inline-flex items-center gap-0.5 p-1 bg-[#F2E9DA] rounded-xl self-start md:self-auto"
        >
          {(
            [
              { id: 'all', label: t.filterAll },
              { id: 'solved', label: t.filterSolved },
              { id: 'unsolved', label: t.filterUnsolved },
            ] as { id: ArchiveFilter; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              aria-pressed={filter === opt.id}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === opt.id
                  ? 'bg-[#FFFDF9] text-[#2D241C] shadow-xs'
                  : 'text-[#685849] hover:text-[#2D241C]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4-column unboxed stat strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-b border-[#E5D9C3] pb-6">
        <div>
          <p className="text-xs font-medium text-[#685849]">{t.statSolved}</p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#2D6A4F] tabular-nums">
            {stats.solvedCount}
            <span className="text-lg font-normal text-[#8A7867]">
              {' '}
              / {availablePuzzles.length}
            </span>
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#685849]">{t.statStreak}</p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#C7861B] tabular-nums">
            {stats.currentStreak}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#685849]">{t.statBest}</p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#7C4257] tabular-nums">
            {stats.bestStreak}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#685849]">{t.statPerfect}</p>
          <p className="mt-1 font-display text-3xl font-semibold text-[#C8553D] tabular-nums">
            {stats.perfectSolves}
          </p>
        </div>
      </div>

      {/* Case Grid — released puzzles only */}
      {filtered.length === 0 ? (
        <div className="py-14 text-center text-sm text-[#685849] bg-[#FFFDF9] border border-[#E5D9C3] rounded-2xl">
          {filter === 'solved' ? t.unsolvedLabel : t.solvedLabel} — 0
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...filtered].reverse().map((raw) => {
            const caseNum = getCaseNumber(raw.date);
            const localized = localizePuzzle(raw, language);
            const prog = progressMap[raw.date];
            const solved = Boolean(prog?.solved);
            const inProgress =
              !solved && (countProgressMarks(prog) > 0 || (prog?.attempts ?? 0) > 0);
            const isToday = raw.date === todayIso;
            const isSelected = raw.date === activeDate;

            return (
              <article
                key={raw.date}
                className={`bg-[#FFFDF9] border rounded-2xl p-5 flex flex-col justify-between transition-colors warm-shadow ${
                  isSelected
                    ? 'border-[#2D6A4F]'
                    : 'border-[#E5D9C3] hover:border-[#C8B698]'
                }`}
              >
                <div>
                  <div className="flex items-center flex-wrap gap-1.5 text-xs text-[#685849] font-mono tabular-nums">
                    <span>
                      {t.caseLabel} {String(caseNum).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatShortDate(raw.date, language)}</span>
                    {isToday && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans font-semibold text-[#2D6A4F]">
                          {t.todayBadge}
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="mt-2 font-display text-xl font-semibold text-[#2D241C] leading-snug">
                    {localized.title}
                  </h2>

                  <p className="mt-1.5 text-sm text-[#685849] line-clamp-2">
                    {solved ? localized.recipe.name : localized.story}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EFE5D2] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs">
                    {solved ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[#2D6A4F]" aria-hidden="true" />
                        <span className="font-semibold text-[#2D6A4F]">{t.solvedLabel}</span>
                        <span aria-hidden="true" className="text-[#C8B698]">
                          ·
                        </span>
                        <span className="font-mono tabular-nums text-[#685849]">
                          {formatDuration(prog.elapsedSeconds)}
                        </span>
                      </>
                    ) : inProgress ? (
                      <>
                        <Clock className="w-3.5 h-3.5 text-[#C7861B]" aria-hidden="true" />
                        <span className="font-semibold text-[#8C5B12]">{t.inProgressLabel}</span>
                      </>
                    ) : (
                      <span className="text-[#8A7867]">{t.unsolvedLabel}</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectCase(raw.date)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      solved
                        ? 'text-[#2D6A4F] bg-[#E3F1EA] hover:bg-[#D2E8DC]'
                        : 'text-[#FFFDF9] bg-[#2D6A4F] hover:bg-[#21513B]'
                    }`}
                  >
                    {solved ? t.reviewCase : t.playCase}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quiet notice that future cases are hidden + Suggest link */}
      <div className="bg-[#FCF2DC]/65 border border-[#ECD8AE] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Clock className="w-5 h-5 text-[#C7861B] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-[#593A0C] leading-relaxed">
            {ex.lockedArchiveNote(countdown)}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSuggest}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#7C4257] bg-[#FFFDF9] hover:bg-[#F5E9ED] border border-[#E5CCD4] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          {ex.suggestTitle}
        </button>
      </div>
    </div>
  );
}
