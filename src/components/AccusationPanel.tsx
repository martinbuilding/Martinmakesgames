import { AlertCircle, Bookmark, Check, CheckCircle2, ChevronDown, Copy, Search } from 'lucide-react';
import { useState } from 'react';
import { EXTRA_UI } from '../data/extraStrings';
import { UI_TEXT } from '../data/i18n';
import type { Accusation, Language, LocalizedPuzzle, PuzzleProgress } from '../types/puzzle';
import { buildShareText, formatDuration } from '../utils/puzzleLogic';

interface AccusationPanelProps {
  puzzle: LocalizedPuzzle;
  progress: PuzzleProgress;
  language: Language;
  shakeKey: number;
  onChangeAccusation: (next: Accusation) => void;
  onSubmit: () => void;
  onScrollToRecipe: () => void;
  onToggleSaveFolder: () => void;
}

export function AccusationPanel({
  puzzle,
  progress,
  language,
  shakeKey,
  onChangeAccusation,
  onSubmit,
  onScrollToRecipe,
  onToggleSaveFolder,
}: AccusationPanelProps) {
  const t = UI_TEXT[language];
  const ex = EXTRA_UI[language];
  const [copied, setCopied] = useState(false);

  const canSubmit =
    Boolean(progress.accusation.suspect) &&
    Boolean(progress.accusation.ingredient) &&
    Boolean(progress.accusation.station);

  const handleCopyShare = async () => {
    const text = buildShareText(puzzle, progress, language);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  if (progress.solved) {
    return (
      <section
        aria-live="polite"
        className="bg-[#DCF8E3] border-2 border-[#2F2117] warm-shadow rounded-2xl p-4 sm:p-5 panel-enter"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#146E36] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-bold text-[#146E36]">
              {t.solvedBannerTitle}
            </h2>
            <p className="mt-1 text-sm leading-snug text-[#2F2117]">
              {t.solvedBannerBody(
                puzzle.solution.suspect,
                puzzle.solution.localizedIngredient,
                puzzle.solution.localizedStation
              )}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-mono font-semibold tabular-nums text-[#146E36]">
              <span>{formatDuration(progress.elapsedSeconds)}</span>
              <span aria-hidden="true">·</span>
              <span>{t.attemptsLabel(progress.attempts)}</span>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onScrollToRecipe}
                className="px-3.5 py-2 text-xs font-bold text-[#FFFFFF] bg-[#DC4433] hover:bg-[#C33626] rounded-xl clue-btn whitespace-nowrap cursor-pointer"
              >
                {t.viewRecipe}
              </button>
              <button
                type="button"
                onClick={onToggleSaveFolder}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl clue-btn whitespace-nowrap cursor-pointer ${
                  progress.savedToFolder
                    ? 'bg-[#F1D06D] text-[#2F2117]'
                    : 'bg-[#FFFEFA] text-[#2F2117] hover:bg-[#FAF3E3]'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${progress.savedToFolder ? 'fill-[#2F2117]' : ''}`}
                  aria-hidden="true"
                />
                {progress.savedToFolder ? ex.savedInFolder : ex.saveToFolder}
              </button>
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#2F2117] bg-[#FFFEFA] hover:bg-[#FAF3E3] rounded-xl clue-btn whitespace-nowrap cursor-pointer"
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
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      key={shakeKey}
      aria-labelledby="accusation-heading"
      className={`clue-card rounded-2xl p-5 ${shakeKey > 0 ? 'shake-once' : ''}`}
    >
      <h2
        id="accusation-heading"
        className="font-display text-2xl font-bold text-[#2F2117] mb-4"
      >
        {t.accusationHeading}
      </h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit) onSubmit();
        }}
        className="space-y-3.5"
      >
        <div>
          <label htmlFor="acc-suspect" className="block text-sm font-bold text-[#2F2117] mb-1.5">
            {t.pickSuspect}
          </label>
          <div className="relative">
            <select
              id="acc-suspect"
              value={progress.accusation.suspect}
              onChange={(e) =>
                onChangeAccusation({ ...progress.accusation, suspect: e.target.value })
              }
              className="w-full h-11 pl-3.5 pr-9 appearance-none text-base sm:text-sm font-medium text-[#2F2117] bg-[#FFFFFF] border-2 border-[#2F2117] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC4433]/35 cursor-pointer"
            >
              <option value="">{t.selectPlaceholder}</option>
              {puzzle.suspects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-[#6A5646] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
          </div>
        </div>

        <div>
          <label htmlFor="acc-ingredient" className="block text-sm font-bold text-[#2F2117] mb-1.5">
            {t.pickIngredient}
          </label>
          <div className="relative">
            <select
              id="acc-ingredient"
              value={progress.accusation.ingredient}
              onChange={(e) =>
                onChangeAccusation({ ...progress.accusation, ingredient: e.target.value })
              }
              className="w-full h-11 pl-3.5 pr-9 appearance-none text-base sm:text-sm font-medium text-[#2F2117] bg-[#FFFFFF] border-2 border-[#2F2117] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC4433]/35 cursor-pointer"
            >
              <option value="">{t.selectPlaceholder}</option>
              {puzzle.rawIngredients.map((raw, idx) => (
                <option key={raw} value={raw}>
                  {puzzle.ingredients[idx]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-[#6A5646] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
          </div>
        </div>

        <div>
          <label htmlFor="acc-station" className="block text-sm font-bold text-[#2F2117] mb-1.5">
            {t.pickStation}
          </label>
          <div className="relative">
            <select
              id="acc-station"
              value={progress.accusation.station}
              onChange={(e) =>
                onChangeAccusation({ ...progress.accusation, station: e.target.value })
              }
              className="w-full h-11 pl-3.5 pr-9 appearance-none text-base sm:text-sm font-medium text-[#2F2117] bg-[#FFFFFF] border-2 border-[#2F2117] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DC4433]/35 cursor-pointer"
            >
              <option value="">{t.selectPlaceholder}</option>
              {puzzle.rawStations.map((raw, idx) => (
                <option key={raw} value={raw}>
                  {puzzle.stations[idx]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-[#6A5646] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
          </div>
        </div>

        {progress.lastFeedback?.type === 'wrong' && (
          <div
            role="alert"
            className="flex items-center gap-2 px-3 py-2.5 bg-[#FBD0D0] border-2 border-[#2F2117] rounded-xl text-xs font-semibold text-[#6F1913]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-[#C93329]" aria-hidden="true" />
            <span>{t.wrongFeedback(progress.lastFeedback.correctCount)}</span>
            <span className="ms-auto opacity-85 whitespace-nowrap">
              {t.attemptsLabel(progress.attempts)}
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full h-12 rounded-xl bg-[#DC4433] hover:bg-[#C63828] disabled:bg-[#DF9B93] disabled:cursor-not-allowed clue-btn inline-flex items-center justify-center gap-2 text-base font-bold text-[#FFFFFF] cursor-pointer"
        >
          <Search className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
          <span>{t.submitAccusation}</span>
        </button>
      </form>
    </section>
  );
}
