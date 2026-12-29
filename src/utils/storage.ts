import { isValidLanguage } from '../data/languages';
import type {
  LeaderboardEntry,
  PuzzleProgress,
  PuzzleSuggestion,
  UserPreferences,
} from '../types/puzzle';

const PREFS_KEY = 'kcc_preferences_v1';
const PROGRESS_KEY = 'kcc_progress_v1';
const LEADERBOARD_KEY = 'kcc_local_leaderboard_v1';
const SUGGESTIONS_KEY = 'kcc_suggestions_v1';

const DEFAULT_PREFS: UserPreferences = {
  language: 'en',
  soundEnabled: true,
  autoCross: true,
  gridTool: 'cycle',
  playerName: '',
};

export function loadPreferences(): UserPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      language: isValidLanguage(parsed.language) ? parsed.language : 'en',
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      autoCross: typeof parsed.autoCross === 'boolean' ? parsed.autoCross : true,
      gridTool:
        parsed.gridTool === 'no' || parsed.gridTool === 'yes' || parsed.gridTool === 'cycle'
          ? parsed.gridTool
          : 'cycle',
      playerName: typeof parsed.playerName === 'string' ? parsed.playerName : '',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

export function loadProgressMap(): Record<string, PuzzleProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, PuzzleProgress>) : {};
  } catch {
    return {};
  }
}

export function saveProgressMap(map: Record<string, PuzzleProgress>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function loadLeaderboard(): LeaderboardEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LeaderboardEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveLeaderboard(entries: LeaderboardEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage errors
  }
}

export function loadSuggestions(): PuzzleSuggestion[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SUGGESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PuzzleSuggestion[]) : [];
  } catch {
    return [];
  }
}

export function saveSuggestions(items: PuzzleSuggestion[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}
