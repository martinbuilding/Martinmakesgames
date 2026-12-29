import { Bookmark, Clock, FolderHeart, Lock, Users, UtensilsCrossed, X } from 'lucide-react';
import { useState } from 'react';
import { EXTRA_UI } from '../data/extraStrings';
import { UI_TEXT } from '../data/i18n';
import type { Language, PuzzleProgress } from '../types/puzzle';
import {
  formatShortDate,
  getAvailablePuzzles,
  getCaseNumber,
  getRecipeImage,
  getTimeUntilMidnight,
  localizePuzzle,
} from '../utils/puzzleLogic';
import { RecipeCard } from './RecipeCard';

interface RecipesViewProps {
  language: Language;
  progressMap: Record<string, PuzzleProgress>;
  onToggleRecipeIngredient: (date: string, idx: number) => void;
  onToggleSaveFolder: (date: string) => void;
  onSelectCase: (date: string) => void;
}

type FolderTab = 'all' | 'saved' | 'missing';

export function RecipesView({
  language,
  progressMap,
  onToggleRecipeIngredient,
  onToggleSaveFolder,
  onSelectCase,
}: RecipesViewProps) {
  const t = UI_TEXT[language];
  const ex = EXTRA_UI[language];
  const [tab, setTab] = useState<FolderTab>('all');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const available = getAvailablePuzzles();
  const collectedCount = available.filter((p) => Boolean(progressMap[p.date]?.solved)).length;
  const missingCount = Math.max(0, available.length - collectedCount);
  const savedCount = available.filter(
    (p) => Boolean(progressMap[p.date]?.solved) && Boolean(progressMap[p.date]?.savedToFolder)
  ).length;
  const progressPct = available.length > 0 ? Math.round((collectedCount / available.length) * 100) : 0;
  const countdown = getTimeUntilMidnight();

  const filtered = available.filter((p) => {
    const prog = progressMap[p.date];
    const solved = Boolean(prog?.solved);
    if (tab === 'saved') return solved && Boolean(prog?.savedToFolder);
    if (tab === 'missing') return !solved;
    return true;
  });

  const selectedPuzzleRaw = selectedDate
    ? available.find((p) => p.date === selectedDate) ?? null
    : null;
  const selectedLocalized = selectedPuzzleRaw
    ? localizePuzzle(selectedPuzzleRaw, language)
    : null;
  const selectedSolved = selectedDate ? Boolean(progressMap[selectedDate]?.solved) : false;

  return (
    <div className="space-y-8 panel-enter">
      {/* Header */}
      <div className="border-b border-[#E5D9C3] pb-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D241C] tracking-tight">
              {t.recipesTitle}
            </h1>
            <p className="mt-2 text-[15px] text-[#685849] max-w-[60ch]">
              {t.recipesSubtitle}
            </p>
          </div>

          {/* Folder Filter Tabs */}
          <div
            role="group"
            aria-label="Filter recipe folder"
            className="inline-flex items-center gap-0.5 p-1 bg-[#F2E9DA] rounded-xl self-start md:self-auto"
          >
            {(
              [
                { id: 'all', label: `${ex.folderTabAll} (${available.length})` },
                { id: 'saved', label: `${ex.folderTabSaved} (${savedCount})` },
                { id: 'missing', label: `${ex.folderTabMissing} (${missingCount})` },
              ] as { id: FolderTab; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTab(opt.id)}
                aria-pressed={tab === opt.id}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === opt.id
                    ? 'bg-[#FFFDF9] text-[#2D241C] shadow-xs'
                    : 'text-[#685849] hover:text-[#2D241C]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Collection Progress Banner */}
        <div className="bg-[#FFFDF9] border border-[#E5D9C3] rounded-2xl p-5 warm-shadow">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#2D241C]">
              <FolderHeart className="w-4 h-4 text-[#C8553D]" aria-hidden="true" />
              <span className="tabular-nums">
                {ex.collectedSummary(collectedCount, available.length)}
              </span>
            </div>
            <span
              className={`text-xs font-semibold tabular-nums ${
                missingCount === 0 ? 'text-[#2D6A4F]' : 'text-[#8C5B12]'
              }`}
            >
              {ex.missingSummary(missingCount)}
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 bg-[#F2E9DA] rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-[#2D6A4F] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {missingCount === 0 && (
            <p className="mt-2.5 text-xs font-medium text-[#2D6A4F]">
              {ex.allCollectedMessage}
            </p>
          )}
        </div>
      </div>

      {/* Recipe Cards Grid */}
      {filtered.length === 0 ? (
        <div className="py-14 px-6 text-center text-sm text-[#685849] bg-[#FFFDF9] border border-[#E5D9C3] rounded-2xl">
          {tab === 'saved' ? ex.folderEmptySaved : ex.folderEmptyMissing}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...filtered].reverse().map((raw) => {
            const localized = localizePuzzle(raw, language);
            const prog = progressMap[raw.date];
            const solved = Boolean(prog?.solved);
            const savedToFolder = Boolean(prog?.savedToFolder);
            const imageUrl = getRecipeImage(raw.date);
            const showImg = solved && imageUrl && !brokenImages[raw.date];
            const caseNum = getCaseNumber(raw.date);

            return (
              <article
                key={raw.date}
                className="bg-[#FFFDF9] border border-[#E5D9C3] rounded-2xl overflow-hidden flex flex-col justify-between warm-shadow"
              >
                <div>
                  {showImg ? (
                    <div className="relative aspect-[4/3] bg-[#F2E9DA] overflow-hidden">
                      <img
                        src={imageUrl}
                        alt={localized.recipe.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [raw.date]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      className={`aspect-[16/10] p-5 border-b border-[#EFE5D2] flex flex-col justify-between ${
                        solved ? 'bg-[#E3F1EA]/70' : 'bg-[#F5EDE0]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[#685849]">
                        <UtensilsCrossed
                          className={`w-5 h-5 stroke-[1.5] ${
                            solved ? 'text-[#2D6A4F]' : 'text-[#8A7867]'
                          }`}
                          aria-hidden="true"
                        />
                        {!solved && (
                          <Lock className="w-4 h-4 text-[#8A7867]" aria-hidden="true" />
                        )}
                      </div>
                      <p className="text-base font-bold text-[#35281E]/85 leading-snug">
                        {localized.title}
                      </p>
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex items-center gap-1.5 text-xs text-[#685849] font-mono tabular-nums">
                      <span>
                        {t.caseLabel} {String(caseNum).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(raw.date, language)}</span>
                      {solved && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{localized.recipe.time}</span>
                        </>
                      )}
                    </div>

                    <h2 className="mt-1.5 font-display text-xl font-semibold text-[#2D241C] leading-snug">
                      {solved ? localized.recipe.name : localized.title}
                    </h2>

                    <p className="mt-1.5 text-sm text-[#685849] line-clamp-2">
                      {solved ? localized.recipe.blurb : t.recipeLocked}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#EFE5D2] flex items-center justify-between gap-2">
                  {solved ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setSelectedDate(raw.date)}
                        className="flex-1 py-2 px-3 text-xs font-semibold text-[#FFFDF9] bg-[#2D6A4F] hover:bg-[#21513B] rounded-lg transition-colors cursor-pointer"
                      >
                        {t.openRecipe}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSaveFolder(raw.date)}
                        aria-pressed={savedToFolder}
                        aria-label={savedToFolder ? ex.savedInFolder : ex.saveToFolder}
                        title={savedToFolder ? ex.savedInFolder : ex.saveToFolder}
                        className={`p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                          savedToFolder
                            ? 'bg-[#FCF2DC] border-[#D8B46C] text-[#C7861B]'
                            : 'bg-[#FBF6EE] border-[#E5D9C3] text-[#685849] hover:border-[#C7861B] hover:text-[#C7861B]'
                        }`}
                      >
                        <Bookmark
                          className={`w-4 h-4 ${savedToFolder ? 'fill-[#C7861B]' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectCase(raw.date)}
                      className="w-full py-2 px-3 text-xs font-semibold text-[#7C4257] bg-[#F5E9ED] hover:bg-[#ECD7DE] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {t.playCase}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Next release countdown note */}
      <div className="bg-[#FCF2DC]/65 border border-[#ECD8AE] rounded-2xl p-4 flex items-center gap-3 text-sm text-[#593A0C]">
        <Clock className="w-4 h-4 text-[#C7861B] shrink-0" aria-hidden="true" />
        <p>{ex.nextPuzzleTomorrow(countdown)}</p>
      </div>

      {/* Modal for reading a collected full recipe */}
      {selectedLocalized && selectedDate && selectedSolved && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedLocalized.recipe.name}
          className="fixed inset-0 z-50 bg-[#2D241C]/60 backdrop-blur-[2px] flex items-start justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setSelectedDate(null)}
        >
          <div
            className="w-full max-w-[920px] my-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-3 text-xs text-[#FBF6EE]/95">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {selectedLocalized.recipe.time}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.servesLabel} {selectedLocalized.recipe.serves}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#2D241C] bg-[#FFFDF9] hover:bg-[#F2E9DA] rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                {t.closeModal}
              </button>
            </div>

            <RecipeCard
              puzzle={selectedLocalized}
              language={language}
              checkedIngredients={progressMap[selectedDate]?.checkedRecipeIngredients ?? []}
              onToggleIngredient={(idx) => onToggleRecipeIngredient(selectedDate, idx)}
              savedToFolder={Boolean(progressMap[selectedDate]?.savedToFolder)}
              onToggleSaveFolder={() => onToggleSaveFolder(selectedDate)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
