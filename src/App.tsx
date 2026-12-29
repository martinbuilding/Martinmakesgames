import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccusationPanel } from './components/AccusationPanel';
import { ArchiveView } from './components/ArchiveView';
import { ConfettiCelebration } from './components/ConfettiCelebration';
import { DailyLeaderboard } from './components/DailyLeaderboard';
import { Header } from './components/Header';
import { LogicGrid } from './components/LogicGrid';
import { RecipeCard } from './components/RecipeCard';
import { RecipesView } from './components/RecipesView';
import { RulesView } from './components/RulesView';
import { SolvedModal } from './components/SolvedModal';
import { StartCover } from './components/StartCover';
import { SuggestPuzzleView } from './components/SuggestPuzzleView';
import { EXTRA_UI } from './data/extraStrings';
import { UI_TEXT } from './data/i18n';
import { getLanguageMeta } from './data/languages';
import type {
  Accusation,
  AppView,
  CellMark,
  GridMarks,
  Language,
  LeaderboardEntry,
  PuzzleProgress,
  PuzzleSuggestion,
  SubGridKey,
  UserPreferences,
} from './types/puzzle';
import {
  applyGridMark,
  computeStats,
  createEmptyProgress,
  formatCaseDate,
  formatDuration,
  getAvailablePuzzles,
  getCaseNumber,
  getCellMark,
  getDefaultPuzzleDate,
  getPuzzleByDate,
  getTodayIso,
  localizePuzzle,
} from './utils/puzzleLogic';
import { playSound } from './utils/sound';
import {
  loadLeaderboard,
  loadPreferences,
  loadProgressMap,
  loadSuggestions,
  saveLeaderboard,
  savePreferences,
  saveProgressMap,
  saveSuggestions,
} from './utils/storage';

export default function App() {
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [progressMap, setProgressMap] = useState<Record<string, PuzzleProgress>>(() =>
    loadProgressMap()
  );
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [suggestions, setSuggestions] = useState<PuzzleSuggestion[]>(() => loadSuggestions());
  const [activeView, setActiveView] = useState<AppView>('cover');
  const [activeDate, setActiveDate] = useState<string>(() => getDefaultPuzzleDate());
  const [undoHistory, setUndoHistory] = useState<Record<string, GridMarks[]>>({});
  const [shakeKey, setShakeKey] = useState(0);
  const [confettiKey, setConfettiKey] = useState(0);
  const [showSolvedModal, setShowSolvedModal] = useState(false);

  const recipeSectionRef = useRef<HTMLDivElement | null>(null);

  const language = prefs.language;
  const langMeta = getLanguageMeta(language);
  const t = UI_TEXT[language];
  const ex = EXTRA_UI[language];
  const todayIso = getTodayIso();

  const availablePuzzles = useMemo(() => getAvailablePuzzles(), []);
  const defaultTodayDate = useMemo(() => getDefaultPuzzleDate(), []);
  const todayRaw = useMemo(() => getPuzzleByDate(defaultTodayDate), [defaultTodayDate]);
  const todayLocalized = useMemo(() => localizePuzzle(todayRaw, language), [todayRaw, language]);
  const todayCaseNumber = useMemo(() => getCaseNumber(defaultTodayDate), [defaultTodayDate]);

  const rawPuzzle = useMemo(() => getPuzzleByDate(activeDate), [activeDate]);
  const puzzle = useMemo(() => localizePuzzle(rawPuzzle, language), [rawPuzzle, language]);
  const availableIndex = useMemo(
    () => availablePuzzles.findIndex((p) => p.date === rawPuzzle.date),
    [availablePuzzles, rawPuzzle.date]
  );
  const caseNumber = useMemo(() => getCaseNumber(rawPuzzle.date), [rawPuzzle.date]);

  const progress = progressMap[rawPuzzle.date] ?? createEmptyProgress(rawPuzzle.date);
  const stats = useMemo(() => computeStats(progressMap), [progressMap]);
  const collectedCount = useMemo(
    () => availablePuzzles.filter((p) => Boolean(progressMap[p.date]?.solved)).length,
    [availablePuzzles, progressMap]
  );

  useEffect(() => {
    savePreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    saveProgressMap(progressMap);
  }, [progressMap]);

  useEffect(() => {
    saveLeaderboard(leaderboard);
  }, [leaderboard]);

  useEffect(() => {
    saveSuggestions(suggestions);
  }, [suggestions]);

  // Apply lang and RTL/LTR direction dynamically
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = langMeta.dir;
  }, [language, langMeta.dir]);

  useEffect(() => {
    if (activeView !== 'today' || progress.solved) return;
    const timer = window.setInterval(() => {
      setProgressMap((prev) => {
        const key = rawPuzzle.date;
        const current = prev[key] ?? createEmptyProgress(key);
        if (current.solved) return prev;
        return {
          ...prev,
          [key]: {
            ...current,
            elapsedSeconds: current.elapsedSeconds + 1,
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeView, rawPuzzle.date, progress.solved]);

  const handleSelectLanguage = (nextLang: Language) => {
    setPrefs((prev) => ({ ...prev, language: nextLang }));
  };

  const handleUndo = useCallback(() => {
    const key = rawPuzzle.date;
    setUndoHistory((prev) => {
      const stack = prev[key];
      if (!stack || stack.length === 0) return prev;
      const previousGrid = stack[stack.length - 1];
      setProgressMap((pm) => {
        const current = pm[key] ?? createEmptyProgress(key);
        return {
          ...pm,
          [key]: { ...current, grid: previousGrid },
        };
      });
      playSound('erase', prefs.soundEnabled);
      return {
        ...prev,
        [key]: stack.slice(0, -1),
      };
    });
  }, [rawPuzzle.date, prefs.soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (activeView === 'today') {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, handleUndo]);

  const updateProgress = (date: string, updater: (curr: PuzzleProgress) => PuzzleProgress) => {
    setProgressMap((prev) => {
      const current = prev[date] ?? createEmptyProgress(date);
      return {
        ...prev,
        [date]: updater(current),
      };
    });
  };

  const handleCellClick = (
    subGrid: SubGridKey,
    row: number,
    col: number,
    forceMark?: CellMark
  ) => {
    const key = rawPuzzle.date;
    const currentMark = getCellMark(progress.grid, subGrid, row, col);
    let nextMark: CellMark;

    if (forceMark) {
      nextMark = forceMark;
    } else if (prefs.gridTool === 'no') {
      nextMark = currentMark === 'no' ? 'empty' : 'no';
    } else if (prefs.gridTool === 'yes') {
      nextMark = currentMark === 'yes' ? 'empty' : 'yes';
    } else {
      nextMark = currentMark === 'empty' ? 'no' : currentMark === 'no' ? 'yes' : 'empty';
    }

    setUndoHistory((prev) => ({
      ...prev,
      [key]: [...(prev[key] ?? []).slice(-29), progress.grid],
    }));

    const nextGrid = applyGridMark(
      progress.grid,
      subGrid,
      row,
      col,
      nextMark,
      prefs.autoCross
    );

    updateProgress(key, (curr) => ({ ...curr, grid: nextGrid }));
    playSound(
      nextMark === 'yes' ? 'markYes' : nextMark === 'no' ? 'markNo' : 'erase',
      prefs.soundEnabled
    );
  };

  const handleClearGrid = () => {
    const key = rawPuzzle.date;
    setUndoHistory((prev) => ({
      ...prev,
      [key]: [...(prev[key] ?? []).slice(-29), progress.grid],
    }));
    updateProgress(key, (curr) => ({ ...curr, grid: {} }));
    playSound('erase', prefs.soundEnabled);
  };

  const handleToggleClue = (idx: number) => {
    updateProgress(rawPuzzle.date, (curr) => {
      const exists = curr.checkedClues.includes(idx);
      const next = exists
        ? curr.checkedClues.filter((i) => i !== idx)
        : [...curr.checkedClues, idx];
      return { ...curr, checkedClues: next };
    });
    playSound('clue', prefs.soundEnabled);
  };

  const handleChangeAccusation = (next: Accusation) => {
    updateProgress(rawPuzzle.date, (curr) => ({
      ...curr,
      accusation: next,
      lastFeedback: curr.lastFeedback?.type === 'wrong' ? null : curr.lastFeedback,
    }));
  };

  const handleSubmitAccusation = () => {
    const guess = progress.accusation;
    if (!guess.suspect || !guess.ingredient || !guess.station) return;

    const sol = rawPuzzle.solution;
    const correctCount =
      (guess.suspect === sol.suspect ? 1 : 0) +
      (guess.ingredient === sol.ingredient ? 1 : 0) +
      (guess.station === sol.station ? 1 : 0);

    if (correctCount === 3) {
      updateProgress(rawPuzzle.date, (curr) => ({
        ...curr,
        attempts: curr.attempts + 1,
        solved: true,
        solvedAt: new Date().toISOString(),
        lastFeedback: { type: 'correct', correctCount: 3, guess },
      }));
      playSound('solved', prefs.soundEnabled);
      setConfettiKey((k) => k + 1);
      setShowSolvedModal(true);
    } else {
      updateProgress(rawPuzzle.date, (curr) => ({
        ...curr,
        attempts: curr.attempts + 1,
        lastFeedback: { type: 'wrong', correctCount, guess },
      }));
      setShakeKey((k) => k + 1);
      playSound('wrong', prefs.soundEnabled);
    }
  };

  const handleToggleRecipeIngredient = (date: string, idx: number) => {
    updateProgress(date, (curr) => {
      const exists = curr.checkedRecipeIngredients.includes(idx);
      const next = exists
        ? curr.checkedRecipeIngredients.filter((i) => i !== idx)
        : [...curr.checkedRecipeIngredients, idx];
      return { ...curr, checkedRecipeIngredients: next };
    });
  };

  const handleToggleSaveFolder = (date: string) => {
    updateProgress(date, (curr) => ({
      ...curr,
      savedToFolder: !curr.savedToFolder,
    }));
  };

  const handleSaveLeaderboardEntry = (name: string) => {
    setPrefs((prev) => ({ ...prev, playerName: name }));
    const entry: LeaderboardEntry = {
      id: `${rawPuzzle.date}-${Date.now()}`,
      date: rawPuzzle.date,
      name,
      elapsedSeconds: progress.elapsedSeconds,
      attempts: progress.attempts,
      hintsUsed: progress.hintsUsed,
      createdAt: new Date().toISOString(),
    };
    setLeaderboard((prev) => [entry, ...prev].slice(0, 120));
  };

  const handleAddSuggestion = (item: Omit<PuzzleSuggestion, 'id' | 'createdAt'>) => {
    const newItem: PuzzleSuggestion = {
      ...item,
      id: `sug-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setSuggestions((prev) => [newItem, ...prev]);
  };

  const handleDeleteSuggestion = (id: string) => {
    setSuggestions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCase = (date: string) => {
    // Only allow navigating to released puzzles
    const allowed = availablePuzzles.some((p) => p.date === date);
    setActiveDate(allowed ? date : defaultTodayDate);
    setActiveView('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollToRecipe = () => {
    setShowSolvedModal(true);
  };

  // Start Cover Screen — clean, colorful, photo-free
  if (activeView === 'cover') {
    return (
      <StartCover
        language={language}
        todayPuzzle={todayLocalized}
        todayCaseNumber={todayCaseNumber}
        todayProgress={progressMap[defaultTodayDate]}
        collectedCount={collectedCount}
        availableCount={availablePuzzles.length}
        onSelectLanguage={handleSelectLanguage}
        onPlayToday={() => handleSelectCase(defaultTodayDate)}
        onOpenArchive={() => handleNavigate('archive')}
        onOpenRecipes={() => handleNavigate('recipes')}
        onOpenRules={() => handleNavigate('rules')}
        onOpenSuggest={() => handleNavigate('suggest')}
      />
    );
  }

  const prevPuzzle = availableIndex > 0 ? availablePuzzles[availableIndex - 1] : null;
  const nextPuzzle =
    availableIndex >= 0 && availableIndex < availablePuzzles.length - 1
      ? availablePuzzles[availableIndex + 1]
      : null;

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col paper-dots text-[#2F2117]">
      <ConfettiCelebration triggerKey={confettiKey} />
      <SolvedModal
        open={showSolvedModal && progress.solved}
        puzzle={puzzle}
        progress={progress}
        language={language}
        entries={leaderboard}
        playerName={prefs.playerName}
        onClose={() => setShowSolvedModal(false)}
        onSaveEntry={handleSaveLeaderboardEntry}
        onToggleRecipeIngredient={(idx) => handleToggleRecipeIngredient(rawPuzzle.date, idx)}
        onToggleSaveFolder={() => handleToggleSaveFolder(rawPuzzle.date)}
      />
      <Header
        activeView={activeView}
        language={language}
        onNavigate={handleNavigate}
        onSelectLanguage={handleSelectLanguage}
      />

      <main
        className={`flex-1 w-full mx-auto px-4 sm:px-6 ${
          activeView === 'today' ? 'max-w-[1060px] py-5' : 'max-w-[1060px] py-6'
        }`}
      >
        {activeView === 'today' && (
          <div className="space-y-6 panel-enter">
            {/* Desktop 2-col: Left = Mystery+Clues + Accusation | Right = Your notes grid.
                Mobile single-col: Mystery+Clues -> Grid -> Accusation (exact match to screenshots!) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* 1. Combined TODAY'S MYSTERY + Clues Card */}
              <section className="lg:col-span-5 lg:order-1 clue-card rounded-2xl p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#DC4433]">
                    {t.todayBadge}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold tabular-nums text-[#6A5646] mr-1">
                      <Clock className="w-3 h-3 text-[#DC4433]" aria-hidden="true" />
                      {formatDuration(progress.elapsedSeconds)}
                    </span>
                    <button
                      type="button"
                      disabled={!prevPuzzle}
                      onClick={() => prevPuzzle && handleSelectCase(prevPuzzle.date)}
                      aria-label={t.prevCase}
                      title={t.prevCase}
                      className="w-7 h-7 inline-flex items-center justify-center rounded-lg bg-[#FDF8EC] border border-[#2F2117] text-[#2F2117] hover:bg-[#F1D06D] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={!nextPuzzle}
                      onClick={() => nextPuzzle && handleSelectCase(nextPuzzle.date)}
                      aria-label={t.nextCase}
                      title={t.nextCase}
                      className="w-7 h-7 inline-flex items-center justify-center rounded-lg bg-[#FDF8EC] border border-[#2F2117] text-[#2F2117] hover:bg-[#F1D06D] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <h1 className="mt-1.5 font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#2F2117] leading-tight">
                  {puzzle.title}
                </h1>
                <p className="text-[11px] font-mono text-[#7B6654] mt-0.5 tabular-nums">
                  #{caseNumber} · {formatCaseDate(puzzle.date, language)}
                </p>

                <p className="mt-3.5 text-[15px] leading-[1.6] text-[#2F2117]">
                  {puzzle.story}
                </p>

                <div className="mt-5 pt-4 border-t border-[#EAE0CC]">
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <h2
                      id="clues-heading"
                      className="font-display text-xl font-bold text-[#2F2117]"
                    >
                      {t.cluesHeading}
                    </h2>
                    <span className="text-[11px] font-mono tabular-nums text-[#7B6654]">
                      {t.cluesProgress(progress.checkedClues.length, puzzle.clues.length)}
                    </span>
                  </div>

                  <ul className="space-y-3" aria-labelledby="clues-heading">
                    {puzzle.clues.map((clue, idx) => {
                      const done = progress.checkedClues.includes(idx);
                      return (
                        <li key={idx}>
                          <button
                            type="button"
                            onClick={() => handleToggleClue(idx)}
                            className="w-full flex items-start gap-3 text-start group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC4433] rounded-md"
                          >
                            <span
                              aria-hidden="true"
                              className={`mt-2 w-2 h-2 rounded-full shrink-0 transition-colors ${
                                done ? 'bg-[#C4B49C]' : 'bg-[#DC4433]'
                              }`}
                            />
                            <span
                              className={`text-[15px] leading-[1.48] transition-colors ${
                                done ? 'line-through text-[#9A8978]' : 'text-[#2F2117]'
                              }`}
                            >
                              {clue}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </section>

              {/* 2. Mobile-First Logic Grid (fits 100% edge-to-edge on ANY phone!) */}
              <div className="lg:col-span-7 lg:order-2 lg:sticky lg:top-20">
                <LogicGrid
                  puzzle={puzzle}
                  grid={progress.grid}
                  language={language}
                  tool={prefs.gridTool}
                  autoCross={prefs.autoCross}
                  soundEnabled={prefs.soundEnabled}
                  canUndo={(undoHistory[rawPuzzle.date]?.length ?? 0) > 0}
                  onToolChange={(gridTool) => setPrefs((prev) => ({ ...prev, gridTool }))}
                  onToggleAutoCross={() =>
                    setPrefs((prev) => ({ ...prev, autoCross: !prev.autoCross }))
                  }
                  onToggleSound={() =>
                    setPrefs((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
                  }
                  onCellClick={handleCellClick}
                  onUndo={handleUndo}
                  onClear={handleClearGrid}
                />
              </div>

              {/* 3. Final accusation card (sits under grid on mobile, under clues on desktop) */}
              <div className="lg:col-span-5 lg:order-3">
                <AccusationPanel
                  puzzle={puzzle}
                  progress={progress}
                  language={language}
                  shakeKey={shakeKey}
                  onChangeAccusation={handleChangeAccusation}
                  onSubmit={handleSubmitAccusation}
                  onScrollToRecipe={handleScrollToRecipe}
                  onToggleSaveFolder={() => handleToggleSaveFolder(rawPuzzle.date)}
                />
              </div>
            </div>

            {progress.solved && (
              <div className="space-y-6 pt-2">
                <DailyLeaderboard
                  date={rawPuzzle.date}
                  progress={progress}
                  language={language}
                  entries={leaderboard}
                  playerName={prefs.playerName}
                  onSaveEntry={handleSaveLeaderboardEntry}
                />

                <div ref={recipeSectionRef} className="scroll-mt-20">
                  <RecipeCard
                    id="unlocked-recipe"
                    puzzle={puzzle}
                    language={language}
                    checkedIngredients={progress.checkedRecipeIngredients}
                    onToggleIngredient={(idx) =>
                      handleToggleRecipeIngredient(rawPuzzle.date, idx)
                    }
                    savedToFolder={Boolean(progress.savedToFolder)}
                    onToggleSaveFolder={() => handleToggleSaveFolder(rawPuzzle.date)}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {activeView === 'archive' && (
          <ArchiveView
            language={language}
            activeDate={rawPuzzle.date}
            progressMap={progressMap}
            stats={stats}
            onSelectCase={handleSelectCase}
            onOpenSuggest={() => handleNavigate('suggest')}
          />
        )}

        {activeView === 'recipes' && (
          <RecipesView
            language={language}
            progressMap={progressMap}
            onToggleRecipeIngredient={handleToggleRecipeIngredient}
            onToggleSaveFolder={handleToggleSaveFolder}
            onSelectCase={handleSelectCase}
          />
        )}

        {activeView === 'suggest' && (
          <SuggestPuzzleView
            language={language}
            suggestions={suggestions}
            onAddSuggestion={handleAddSuggestion}
            onDeleteSuggestion={handleDeleteSuggestion}
          />
        )}

        {activeView === 'rules' && (
          <RulesView
            language={language}
            onStartSolving={() => handleSelectCase(defaultTodayDate)}
          />
        )}
      </main>

      {(activeView !== 'today' || progress.solved) && (
        <footer className="border-t border-[#ECDEC6] bg-[#FFF8EC] mt-6">
          <div className="max-w-[1120px] mx-auto px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6E5B4B]">
            <p>{t.footerNote}</p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleNavigate('archive')}
                className="hover:text-[#35281E] transition-colors cursor-pointer"
              >
                {t.nav.archive}
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('recipes')}
                className="hover:text-[#35281E] transition-colors cursor-pointer"
              >
                {t.nav.recipes}
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('suggest')}
                className="hover:text-[#A83E5C] transition-colors cursor-pointer"
              >
                {ex.navSuggest}
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('rules')}
                className="hover:text-[#35281E] transition-colors cursor-pointer"
              >
                {t.nav.rules}
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
