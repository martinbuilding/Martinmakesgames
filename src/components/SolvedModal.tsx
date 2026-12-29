import { Check, CheckCircle2, Copy, Trophy, UtensilsCrossed, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EXTRA_UI } from '../data/extraStrings';
import { UI_TEXT } from '../data/i18n';
import type { Language, LeaderboardEntry, LocalizedPuzzle, PuzzleProgress } from '../types/puzzle';
import { buildShareText, formatDuration } from '../utils/puzzleLogic';
import { DailyLeaderboard } from './DailyLeaderboard';
import { RecipeCard } from './RecipeCard';

interface SolvedModalProps {
  open: boolean;
  puzzle: LocalizedPuzzle;
  progress: PuzzleProgress;
  language: Language;
  entries: LeaderboardEntry[];
  playerName: string;
  onClose: () => void;
  onSaveEntry: (name: string) => void;
  onToggleRecipeIngredient: (idx: number) => void;
  onToggleSaveFolder: () => void;
}

type ModalTab = 'stats' | 'recipe';

export function SolvedModal({
  open,
  puzzle,
  progress,
  language,
  entries,
  playerName,
  onClose,
  onSaveEntry,
  onToggleRecipeIngredient,
  onToggleSaveFolder,
}: SolvedModalProps) {
  const t = UI_TEXT[language];
  const ex = EXTRA_UI[language];
  const [tab, setTab] = useState<ModalTab>('stats');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab('stats');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyShare = async () => {
    const text = buildShareText(puzzle, progress, language);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="solved-modal-title"
      className="fixed inset-0 z-40 bg-[#2F2117]/60 backdrop-blur-[2px] flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[680px] my-4 sm:my-8 clue-card rounded-3xl overflow-hidden bg-[#FDF8EC] panel-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Celebratory Header */}
        <div className="bg-[#DCF8E3] border-b-2 border-[#2F2117] p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-[#FFFFFF] border-2 border-[#2F2117] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-[#146E36]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="solved-modal-title"
                  className="font-display text-2xl font-bold text-[#146E36] leading-tight"
                >
                  {t.solvedBannerTitle}
                </h2>
                <p className="mt-1 text-xs sm:text-sm font-medium text-[#2F2117] leading-snug">
                  {t.solvedBannerBody(
                    puzzle.solution.suspect,
                    puzzle.solution.localizedIngredient,
                    puzzle.solution.localizedStation
                  )}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-mono font-bold tabular-nums text-[#146E36]">
                  <span>{formatDuration(progress.elapsedSeconds)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.attemptsLabel(progress.attempts)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeModal}
              className="w-9 h-9 rounded-xl bg-[#FFFEFA] hover:bg-[#FAF3E3] clue-btn flex items-center justify-center shrink-0 text-[#2F2117] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-3 text-xs font-semibold text-[#2F2117]/85">
            {ex.dailyStatsSub}
          </p>

          {/* Two clean tabs: Stats vs Recipe */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTab('stats')}
              aria-pressed={tab === 'stats'}
              className={`h-10 px-3 rounded-xl clue-btn inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold cursor-pointer ${
                tab === 'stats'
                  ? 'bg-[#F1D06D] text-[#2F2117]'
                  : 'bg-[#FFFEFA] text-[#5C4B3B] hover:bg-[#FAF3E3]'
              }`}
            >
              <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{ex.dailyStatsTitle}</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('recipe')}
              aria-pressed={tab === 'recipe'}
              className={`h-10 px-3 rounded-xl clue-btn inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold cursor-pointer ${
                tab === 'recipe'
                  ? 'bg-[#DC4433] text-[#FFFFFF]'
                  : 'bg-[#FFFEFA] text-[#5C4B3B] hover:bg-[#FAF3E3]'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.viewRecipe}</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-5 max-h-[68vh] overflow-y-auto">
          {tab === 'stats' ? (
            <DailyLeaderboard
              date={puzzle.date}
              progress={progress}
              language={language}
              entries={entries}
              playerName={playerName}
              onSaveEntry={onSaveEntry}
            />
          ) : (
            <RecipeCard
              puzzle={puzzle}
              language={language}
              checkedIngredients={progress.checkedRecipeIngredients}
              onToggleIngredient={onToggleRecipeIngredient}
              savedToFolder={Boolean(progress.savedToFolder)}
              onToggleSaveFolder={onToggleSaveFolder}
            />
          )}
        </div>

        {/* Footer actions */}
        <div className="border-t-2 border-[#2F2117] bg-[#F2EAD7] px-4 sm:px-5 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopyShare}
            className="h-9 px-3 rounded-xl bg-[#FFFEFA] hover:bg-[#FAF3E3] clue-btn inline-flex items-center gap-1.5 text-xs font-bold text-[#2F2117] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#146E36]" aria-hidden="true" />
                {t.copiedResult}
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                {t.shareResult}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-xl bg-[#2F2117] text-[#FDF8EC] text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
          >
            {t.closeModal}
          </button>
        </div>
      </div>
    </div>
  );
}
