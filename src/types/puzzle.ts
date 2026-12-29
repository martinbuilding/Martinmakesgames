export type Language =
  | 'en'
  | 'da'
  | 'es'
  | 'fr'
  | 'zh'
  | 'ja'
  | 'sv'
  | 'no'
  | 'it'
  | 'ar'
  | 'ru';

export type AppView = 'cover' | 'today' | 'archive' | 'recipes' | 'rules' | 'suggest';

export type CellMark = 'empty' | 'no' | 'yes';

export type SubGridKey = 'si' | 'ss' | 'ti';

export type GridTool = 'cycle' | 'no' | 'yes';

export interface RecipeData {
  name: string;
  blurb: string;
  time: string;
  serves: string;
  ingredients: string[];
  steps: string[];
}

export interface PuzzleTranslation {
  title: string;
  story: string;
  ingredients: string[];
  stations: string[];
  clues: string[];
  recipe: RecipeData;
}

export interface Puzzle {
  date: string;
  title: string;
  story: string;
  suspects: string[];
  ingredients: string[];
  stations: string[];
  clues: string[];
  solution: {
    suspect: string;
    ingredient: string;
    station: string;
  };
  recipe: RecipeData;
  translations?: {
    da?: PuzzleTranslation;
  };
}

export interface LocalizedPuzzle {
  date: string;
  title: string;
  story: string;
  suspects: string[];
  ingredients: string[];
  stations: string[];
  rawIngredients: string[];
  rawStations: string[];
  clues: string[];
  solution: {
    suspect: string;
    ingredient: string;
    station: string;
    localizedIngredient: string;
    localizedStation: string;
  };
  recipe: RecipeData;
}

export type GridMarks = Record<string, CellMark>;

export interface Accusation {
  suspect: string;
  ingredient: string;
  station: string;
}

export interface PuzzleProgress {
  date: string;
  grid: GridMarks;
  checkedClues: number[];
  checkedRecipeIngredients: number[];
  accusation: Accusation;
  solved: boolean;
  solvedAt?: string;
  savedToFolder?: boolean;
  attempts: number;
  hintsUsed: number;
  elapsedSeconds: number;
  lastFeedback?: {
    type: 'correct' | 'wrong';
    correctCount: number;
    guess: Accusation;
  } | null;
}

export interface LeaderboardEntry {
  id: string;
  date: string;
  name: string;
  elapsedSeconds: number;
  attempts: number;
  hintsUsed: number;
  createdAt: string;
}

export interface PuzzleSuggestion {
  id: string;
  title: string;
  story: string;
  suspects: [string, string, string];
  ingredients: [string, string, string];
  stations: [string, string, string];
  recipeName: string;
  author: string;
  createdAt: string;
}

export interface UserPreferences {
  language: Language;
  soundEnabled: boolean;
  autoCross: boolean;
  gridTool: GridTool;
  playerName: string;
}

export interface PlayerStats {
  solvedCount: number;
  currentStreak: number;
  bestStreak: number;
  perfectSolves: number;
}
