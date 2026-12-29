import { Check, Copy, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { EXTRA_UI } from '../data/extraStrings';
import { UI_TEXT } from '../data/i18n';
import type { Language, PuzzleSuggestion } from '../types/puzzle';

interface SuggestPuzzleViewProps {
  language: Language;
  suggestions: PuzzleSuggestion[];
  onAddSuggestion: (item: Omit<PuzzleSuggestion, 'id' | 'createdAt'>) => void;
  onDeleteSuggestion: (id: string) => void;
}

export function SuggestPuzzleView({
  language,
  suggestions,
  onAddSuggestion,
  onDeleteSuggestion,
}: SuggestPuzzleViewProps) {
  const ex = EXTRA_UI[language];
  const t = UI_TEXT[language];
  const [title, setTitle] = useState('');
  const [story, setStory] = useState('');
  const [suspects, setSuspects] = useState<[string, string, string]>(['', '', '']);
  const [ingredients, setIngredients] = useState<[string, string, string]>(['', '', '']);
  const [stations, setStations] = useState<[string, string, string]>(['', '', '']);
  const [recipeName, setRecipeName] = useState('');
  const [author, setAuthor] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const canSubmit =
    title.trim().length > 0 &&
    story.trim().length > 0 &&
    suspects.every((s) => s.trim().length > 0) &&
    ingredients.every((i) => i.trim().length > 0) &&
    stations.every((st) => st.trim().length > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onAddSuggestion({
      title: title.trim(),
      story: story.trim(),
      suspects: [suspects[0].trim(), suspects[1].trim(), suspects[2].trim()],
      ingredients: [ingredients[0].trim(), ingredients[1].trim(), ingredients[2].trim()],
      stations: [stations[0].trim(), stations[1].trim(), stations[2].trim()],
      recipeName: recipeName.trim(),
      author: author.trim(),
    });
    setTitle('');
    setStory('');
    setSuspects(['', '', '']);
    setIngredients(['', '', '']);
    setStations(['', '', '']);
    setRecipeName('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  const handleCopyJson = async (item: PuzzleSuggestion) => {
    const json = JSON.stringify(
      {
        title: item.title,
        story: item.story,
        suspects: item.suspects,
        ingredients: item.ingredients,
        stations: item.stations,
        recipeName: item.recipeName || undefined,
        suggestedBy: item.author || undefined,
      },
      null,
      2
    );
    try {
      await navigator.clipboard.writeText(json);
    } catch {
      const area = document.createElement('textarea');
      area.value = json;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-[820px] mx-auto space-y-8 panel-enter">
      <div className="border-b border-[#E5D9C3] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D241C] tracking-tight">
          {ex.suggestTitle}
        </h1>
        <p className="mt-2 text-[15px] text-[#685849] max-w-[60ch]">
          {ex.suggestSubtitle}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[#FFFDF9] border border-[#E5D9C3] rounded-2xl p-6 warm-shadow space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="sug-title" className="block text-xs font-semibold text-[#2D241C] mb-1.5">
              {ex.suggestFieldTitle} *
            </label>
            <input
              id="sug-title"
              type="text"
              required
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-[#FBF6EE] border border-[#D8C9AE] rounded-lg focus:outline-none focus:border-[#2D6A4F]"
            />
          </div>
          <div>
            <label htmlFor="sug-author" className="block text-xs font-semibold text-[#2D241C] mb-1.5">
              {ex.suggestFieldAuthor}
            </label>
            <input
              id="sug-author"
              type="text"
              maxLength={40}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-[#FBF6EE] border border-[#D8C9AE] rounded-lg focus:outline-none focus:border-[#2D6A4F]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="sug-story" className="block text-xs font-semibold text-[#2D241C] mb-1.5">
            {ex.suggestFieldStory} *
          </label>
          <textarea
            id="sug-story"
            required
            rows={3}
            maxLength={400}
            value={story}
            onChange={(e) => setStory(e.target.value)}
            className="w-full p-3 text-sm bg-[#FBF6EE] border border-[#D8C9AE] rounded-lg focus:outline-none focus:border-[#2D6A4F] resize-y"
          />
        </div>

        {/* Color-coded trio inputs matching the grid */}
        <div className="space-y-4">
          <div>
            <p className="text-xs font-bold text-[#7C4257] mb-1.5">{ex.suggestFieldSuspects} *</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[0, 1, 2].map((idx) => (
                <input
                  key={`s-${idx}`}
                  type="text"
                  required
                  maxLength={28}
                  value={suspects[idx]}
                  onChange={(e) => {
                    const next = [...suspects] as [string, string, string];
                    next[idx] = e.target.value;
                    setSuspects(next);
                  }}
                  placeholder={`#${idx + 1}`}
                  className="h-10 px-3 text-sm bg-[#FAF2F4] border border-[#E5CCD4] rounded-lg focus:outline-none focus:border-[#7C4257]"
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-[#1E5B40] mb-1.5">{ex.suggestFieldIngredients} *</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[0, 1, 2].map((idx) => (
                <input
                  key={`i-${idx}`}
                  type="text"
                  required
                  maxLength={28}
                  value={ingredients[idx]}
                  onChange={(e) => {
                    const next = [...ingredients] as [string, string, string];
                    next[idx] = e.target.value;
                    setIngredients(next);
                  }}
                  placeholder={`#${idx + 1}`}
                  className="h-10 px-3 text-sm bg-[#F0F7F3] border border-[#C6DFD2] rounded-lg focus:outline-none focus:border-[#2D6A4F]"
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-[#8C5B12] mb-1.5">{ex.suggestFieldStations} *</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[0, 1, 2].map((idx) => (
                <input
                  key={`st-${idx}`}
                  type="text"
                  required
                  maxLength={28}
                  value={stations[idx]}
                  onChange={(e) => {
                    const next = [...stations] as [string, string, string];
                    next[idx] = e.target.value;
                    setStations(next);
                  }}
                  placeholder={`#${idx + 1}`}
                  className="h-10 px-3 text-sm bg-[#FDF7EA] border border-[#ECD8AE] rounded-lg focus:outline-none focus:border-[#C7861B]"
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="sug-recipe" className="block text-xs font-semibold text-[#2D241C] mb-1.5">
            {ex.suggestFieldRecipe}
          </label>
          <input
            id="sug-recipe"
            type="text"
            maxLength={80}
            value={recipeName}
            onChange={(e) => setRecipeName(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-[#FBF6EE] border border-[#D8C9AE] rounded-lg focus:outline-none focus:border-[#2D6A4F]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="text-sm font-medium text-[#2D6A4F]">
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 panel-enter">
                <Check className="w-4 h-4" aria-hidden="true" />
                {ex.suggestSavedToast}
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={!canSubmit}
            className="px-6 py-2.5 text-sm font-semibold text-[#FFFDF9] bg-[#2D6A4F] hover:bg-[#21513B] disabled:bg-[#C8B698] disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
          >
            {ex.suggestSubmit}
          </button>
        </div>
      </form>

      {/* Saved Suggestions List */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#2D241C]">
          {ex.suggestSavedList}
        </h2>

        {suggestions.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#685849] bg-[#FFFDF9] border border-[#E5D9C3] rounded-2xl">
            {ex.suggestEmpty}
          </div>
        ) : (
          <div className="space-y-3">
            {suggestions.map((item) => (
              <article
                key={item.id}
                className="bg-[#FFFDF9] border border-[#E5D9C3] rounded-2xl p-5 warm-shadow"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#2D241C]">
                      {item.title}
                    </h3>
                    {item.author && (
                      <p className="text-xs text-[#685849] mt-0.5">{item.author}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyJson(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2D6A4F] bg-[#E3F1EA] hover:bg-[#D4E9DE] rounded-lg transition-colors cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          {ex.copiedJson}
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          {ex.copyJson}
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSuggestion(item.id)}
                      aria-label={ex.deleteBtn}
                      className="p-1.5 text-[#685849] hover:text-[#C8553D] hover:bg-[#FBECE8] rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <p className="mt-2 text-sm text-[#5B4C3F]">{item.story}</p>

                <div className="mt-3 pt-3 border-t border-[#EFE5D2] grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <p className="text-[#7C4257]">
                    <span className="font-semibold">{t.axisSuspects}: </span>
                    {item.suspects.join(', ')}
                  </p>
                  <p className="text-[#1E5B40]">
                    <span className="font-semibold">{t.axisIngredients}: </span>
                    {item.ingredients.join(', ')}
                  </p>
                  <p className="text-[#8C5B12]">
                    <span className="font-semibold">{t.axisStations}: </span>
                    {item.stations.join(', ')}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
