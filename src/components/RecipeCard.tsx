import { Bookmark, Check, Clock, Users, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { EXTRA_UI } from '../data/extraStrings';
import { UI_TEXT } from '../data/i18n';
import type { Language, LocalizedPuzzle } from '../types/puzzle';
import { formatCaseDate, getRecipeImage } from '../utils/puzzleLogic';

interface RecipeCardProps {
  puzzle: LocalizedPuzzle;
  language: Language;
  checkedIngredients: number[];
  onToggleIngredient: (index: number) => void;
  savedToFolder?: boolean;
  onToggleSaveFolder?: () => void;
  id?: string;
}

export function RecipeCard({
  puzzle,
  language,
  checkedIngredients,
  onToggleIngredient,
  savedToFolder = false,
  onToggleSaveFolder,
  id,
}: RecipeCardProps) {
  const t = UI_TEXT[language];
  const ex = EXTRA_UI[language];
  const [imgError, setImgError] = useState(false);
  const imageUrl = getRecipeImage(puzzle.date);

  return (
    <article
      id={id}
      className="bg-[#FFFDF9] border border-[#E5D9C3] rounded-2xl overflow-hidden warm-shadow panel-enter"
    >
      {/* Top Split: Photography or Editorial Typographic Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {imageUrl && !imgError ? (
          <div className="lg:col-span-5 relative bg-[#F2E9DA] aspect-[4/3] lg:aspect-auto lg:min-h-[260px]">
            <img
              src={imageUrl}
              alt={puzzle.recipe.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="lg:col-span-5 bg-[#FCF2DC]/70 border-b lg:border-b-0 lg:border-r border-[#E5D9C3] p-8 flex flex-col justify-between min-h-[200px]">
            <UtensilsCrossed className="w-7 h-7 text-[#C7861B] stroke-[1.5]" aria-hidden="true" />
            <div>
              <p className="font-mono text-xs text-[#685849] tabular-nums">
                {formatCaseDate(puzzle.date, language)}
              </p>
              <p className="mt-1 text-xl font-bold text-[#A83E5C] leading-snug">
                {puzzle.title}
              </p>
            </div>
          </div>
        )}

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="text-xs font-semibold text-[#2D6A4F] tracking-wide">
              {t.unlockedRecipeKicker}
            </p>

            {onToggleSaveFolder && (
              <button
                type="button"
                onClick={onToggleSaveFolder}
                aria-pressed={savedToFolder}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  savedToFolder
                    ? 'bg-[#FCF2DC] border-[#D8B46C] text-[#7A5110]'
                    : 'bg-[#FBF6EE] border-[#E5D9C3] text-[#5B4C3F] hover:border-[#C7861B] hover:text-[#7A5110]'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${savedToFolder ? 'fill-[#C7861B] text-[#C7861B]' : ''}`}
                  aria-hidden="true"
                />
                {savedToFolder ? ex.savedInFolder : ex.saveToFolder}
              </button>
            )}
          </div>

          <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#2D241C] leading-tight">
            {puzzle.recipe.name}
          </h3>
          <p className="mt-3 text-[15px] leading-relaxed text-[#5B4C3F] max-w-[54ch]">
            {puzzle.recipe.blurb}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-[#2D241C]">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="w-4 h-4 text-[#C7861B]" aria-hidden="true" />
              {puzzle.recipe.time}
            </span>
            <span aria-hidden="true" className="text-[#C8B698]">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Users className="w-4 h-4 text-[#7C4257]" aria-hidden="true" />
              {t.servesLabel} {puzzle.recipe.serves}
            </span>
          </div>
        </div>
      </div>

      {/* Ingredients + Method */}
      <div className="border-t border-[#EFE5D2] grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[#EFE5D2] bg-[#FBF6EE]/70">
          <h4 className="font-display text-lg font-semibold text-[#2D241C]">
            {t.recipeIngredientsHeading}
          </h4>
          <p className="mt-1 text-xs text-[#685849]">{t.recipeChecklistTip}</p>

          <ul className="mt-4 divide-y divide-[#EFE5D2]">
            {puzzle.recipe.ingredients.map((item, idx) => {
              const checked = checkedIngredients.includes(idx);
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => onToggleIngredient(idx)}
                    className="w-full py-2.5 flex items-start gap-3 text-start group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] rounded-sm"
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-[#2D6A4F] border-[#2D6A4F] text-[#FFFDF9]'
                          : 'bg-[#FFFDF9] border-[#C8B698] group-hover:border-[#2D6A4F]'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span
                      className={`text-sm leading-snug transition-colors ${
                        checked ? 'line-through text-[#8A7867]' : 'text-[#2D241C]'
                      }`}
                    >
                      {item}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8">
          <h4 className="font-display text-lg font-semibold text-[#2D241C]">
            {t.recipeStepsHeading}
          </h4>
          <ol className="mt-4 space-y-4">
            {puzzle.recipe.steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-4">
                <span className="font-mono text-xs font-semibold text-[#2D6A4F] bg-[#E3F1EA] w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {idx + 1}
                </span>
                <p className="text-[15px] leading-relaxed text-[#2D241C] max-w-[62ch]">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </article>
  );
}
