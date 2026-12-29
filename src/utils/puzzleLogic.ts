import puzzlesData from '../data/puzzles.json';
import { UI_TEXT } from '../data/i18n';
import { getLanguageMeta } from '../data/languages';
import { EXTRA_PUZZLE_TRANSLATIONS } from '../data/translations';
import type {
  CellMark,
  GridMarks,
  Language,
  LocalizedPuzzle,
  PlayerStats,
  Puzzle,
  PuzzleProgress,
  SubGridKey,
} from '../types/puzzle';

export const PUZZLES: Puzzle[] = puzzlesData as Puzzle[];

export const COVER_IMAGE = '/src/assets/images/cover_bistro_caper_1798532960936.jpg';
export const HERO_IMAGE = '/src/assets/images/hero_kitchen_mystery_1798532565067.jpg';
export const OG_COVER_IMAGE = '/src/assets/images/og_social_cover_1798532960426.jpg';

const RECIPE_IMAGE_MAP: Record<string, string> = {
  '2026-12-28': '/src/assets/images/recipe_cheese_souffle_1798532565591.jpg',
  '2026-12-29': '/src/assets/images/recipe_lemon_sauce_1798532565876.jpg',
  '2026-12-30': '/src/assets/images/recipe_honey_cake_1798532566033.jpg',
  '2026-12-31': '/src/assets/images/recipe_citrus_punch_1798532566285.jpg',
};

export function getRecipeImage(date: string): string | null {
  return RECIPE_IMAGE_MAP[date] ?? null;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Only returns puzzles released on or before today so upcoming puzzles & recipes remain hidden.
 */
export function getAvailablePuzzles(): Puzzle[] {
  const today = getTodayIso();
  const released = PUZZLES.filter((p) => p.date <= today);
  return released.length > 0 ? released : [PUZZLES[0]];
}

export function getNextReleaseDate(): string | null {
  const today = getTodayIso();
  const future = PUZZLES.filter((p) => p.date > today).sort((a, b) => a.date.localeCompare(b.date));
  return future.length > 0 ? future[0].date : null;
}

export function getTimeUntilMidnight(): string {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  const diffMs = Math.max(0, tomorrow.getTime() - now.getTime());
  const hrs = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

export function getDefaultPuzzleDate(): string {
  const available = getAvailablePuzzles();
  return available[available.length - 1].date;
}

export function getPuzzleByDate(date: string): Puzzle {
  const available = getAvailablePuzzles();
  return available.find((p) => p.date === date) ?? available[available.length - 1];
}

export function getCaseNumber(date: string): number {
  const idx = PUZZLES.findIndex((p) => p.date === date);
  return idx >= 0 ? idx + 1 : 1;
}

export function localizePuzzle(puzzle: Puzzle, language: Language): LocalizedPuzzle {
  const translation =
    language === 'da'
      ? puzzle.translations?.da
      : language === 'en'
        ? undefined
        : EXTRA_PUZZLE_TRANSLATIONS[language]?.[puzzle.date];

  const ingredients = translation ? translation.ingredients : puzzle.ingredients;
  const stations = translation ? translation.stations : puzzle.stations;

  const ingIdx = puzzle.ingredients.indexOf(puzzle.solution.ingredient);
  const stIdx = puzzle.stations.indexOf(puzzle.solution.station);

  return {
    date: puzzle.date,
    title: translation ? translation.title : puzzle.title,
    story: translation ? translation.story : puzzle.story,
    suspects: puzzle.suspects,
    ingredients,
    stations,
    rawIngredients: puzzle.ingredients,
    rawStations: puzzle.stations,
    clues: translation ? translation.clues : puzzle.clues,
    solution: {
      suspect: puzzle.solution.suspect,
      ingredient: puzzle.solution.ingredient,
      station: puzzle.solution.station,
      localizedIngredient: ingIdx >= 0 ? ingredients[ingIdx] : puzzle.solution.ingredient,
      localizedStation: stIdx >= 0 ? stations[stIdx] : puzzle.solution.station,
    },
    recipe: translation ? translation.recipe : puzzle.recipe,
  };
}

export function formatCaseDate(dateIso: string, language: Language): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const { locale } = getLanguageMeta(language);
  try {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(dt);
  } catch {
    return dateIso;
  }
}

export function formatShortDate(dateIso: string, language: Language): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const { locale } = getLanguageMeta(language);
  try {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
    }).format(dt);
  } catch {
    return dateIso;
  }
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function makeCellKey(subGrid: SubGridKey, row: number, col: number): string {
  return `${subGrid}:${row}:${col}`;
}

export function getCellMark(grid: GridMarks, subGrid: SubGridKey, row: number, col: number): CellMark {
  return grid[makeCellKey(subGrid, row, col)] ?? 'empty';
}

export function applyGridMark(
  grid: GridMarks,
  subGrid: SubGridKey,
  row: number,
  col: number,
  nextMark: CellMark,
  autoCross: boolean
): GridMarks {
  const next: GridMarks = { ...grid };
  const key = makeCellKey(subGrid, row, col);
  next[key] = nextMark;

  if (autoCross && nextMark === 'yes') {
    for (let i = 0; i < 3; i++) {
      if (i !== col) {
        const rk = makeCellKey(subGrid, row, i);
        if (next[rk] !== 'yes') next[rk] = 'no';
      }
      if (i !== row) {
        const ck = makeCellKey(subGrid, i, col);
        if (next[ck] !== 'yes') next[ck] = 'no';
      }
    }
  }
  return next;
}

export function createEmptyProgress(date: string): PuzzleProgress {
  return {
    date,
    grid: {},
    checkedClues: [],
    checkedRecipeIngredients: [],
    accusation: {
      suspect: '',
      ingredient: '',
      station: '',
    },
    solved: false,
    savedToFolder: false,
    attempts: 0,
    hintsUsed: 0,
    elapsedSeconds: 0,
    lastFeedback: null,
  };
}

export function countProgressMarks(progress?: PuzzleProgress): number {
  if (!progress) return 0;
  return Object.values(progress.grid).filter((v) => v === 'no' || v === 'yes').length;
}

export function computeStats(progressMap: Record<string, PuzzleProgress>): PlayerStats {
  const availableDates = getAvailablePuzzles().map((p) => p.date).sort();
  let solvedCount = 0;
  let perfectSolves = 0;
  let bestStreak = 0;
  let running = 0;

  for (const date of availableDates) {
    const prog = progressMap[date];
    if (prog?.solved) {
      solvedCount += 1;
      if (prog.attempts === 1 && prog.hintsUsed === 0) {
        perfectSolves += 1;
      }
      running += 1;
      if (running > bestStreak) bestStreak = running;
    } else {
      running = 0;
    }
  }

  const reversed = [...availableDates].reverse();
  let currentStreak = 0;
  for (let i = 0; i < reversed.length; i++) {
    const d = reversed[i];
    if (progressMap[d]?.solved) {
      currentStreak += 1;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }

  return {
    solvedCount,
    currentStreak,
    bestStreak,
    perfectSolves,
  };
}

/**
 * Deterministic daily benchmark distribution (estimated player times for comparison)
 * keyed strictly by puzzle date so each day has a realistic, consistent curve.
 */
export interface DailyBenchmark {
  medianSeconds: number;
  fastSeconds: number;
  buckets: { label: string; maxSec: number; pct: number }[];
  percentileFaster: number;
  tier: 'master' | 'sharp' | 'steady' | 'rookie';
  score: number;
}

export function computeDailyBenchmark(
  date: string,
  elapsedSeconds: number,
  attempts: number,
  hintsUsed: number
): DailyBenchmark {
  const seed = date.split('-').reduce((acc, n) => acc + Number(n) * 17, 0);
  const medianSeconds = 115 + (seed % 55); // ~1:55 to 2:50
  const fastSeconds = 55 + (seed % 25);

  const buckets = [
    { label: '< 1:00', maxSec: 60, pct: 12 },
    { label: '1–2 min', maxSec: 120, pct: 28 },
    { label: '2–3 min', maxSec: 180, pct: 32 },
    { label: '3–5 min', maxSec: 300, pct: 19 },
    { label: '5+ min', maxSec: Infinity, pct: 9 },
  ];

  // Penalty adjustment for extra attempts/hints
  const effectiveSec = elapsedSeconds + Math.max(0, attempts - 1) * 35 + hintsUsed * 45;
  const ratio = effectiveSec / medianSeconds;

  let percentileFaster = 50;
  if (ratio <= 0.45) percentileFaster = 96;
  else if (ratio <= 0.65) percentileFaster = 88;
  else if (ratio <= 0.85) percentileFaster = 74;
  else if (ratio <= 1.05) percentileFaster = 56;
  else if (ratio <= 1.35) percentileFaster = 38;
  else if (ratio <= 1.8) percentileFaster = 22;
  else percentileFaster = 11;

  const rawScore = Math.round(
    Math.max(
      120,
      Math.min(1000, 1000 - Math.max(0, elapsedSeconds - 20) * 2 - Math.max(0, attempts - 1) * 110 - hintsUsed * 140)
    )
  );

  const tier: DailyBenchmark['tier'] =
    attempts === 1 && hintsUsed === 0 && elapsedSeconds <= fastSeconds + 35
      ? 'master'
      : percentileFaster >= 65
        ? 'sharp'
        : percentileFaster >= 35
          ? 'steady'
          : 'rookie';

  return {
    medianSeconds,
    fastSeconds,
    buckets,
    percentileFaster,
    tier,
    score: rawScore,
  };
}

export function buildShareText(
  puzzle: LocalizedPuzzle,
  progress: PuzzleProgress,
  language: Language
): string {
  const t = UI_TEXT[language];
  const caseNum = getCaseNumber(puzzle.date);
  const attemptsText =
    progress.attempts === 1 ? t.sharePerfect : t.shareAttempts(progress.attempts);

  const tiles = [
    progress.solved ? '🟩' : '⬜',
    progress.attempts <= 1 ? '🟩' : progress.attempts === 2 ? '🟨' : '⬜',
  ].join('');

  return [
    `${t.shareTitle} #${caseNum}`,
    `${puzzle.title} (${formatShortDate(puzzle.date, language)})`,
    `${tiles}  ${formatDuration(progress.elapsedSeconds)}`,
    attemptsText,
  ].join('\n');
}
