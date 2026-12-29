import type { Language, PuzzleTranslation } from '../../types/puzzle';
import { PUZZLES_AR } from './ar';
import { PUZZLES_ES } from './es';
import { PUZZLES_FR } from './fr';
import { PUZZLES_IT } from './it';
import { PUZZLES_JA } from './ja';
import { PUZZLES_NO } from './no';
import { PUZZLES_RU } from './ru';
import { PUZZLES_SV } from './sv';
import { PUZZLES_ZH } from './zh';

export const EXTRA_PUZZLE_TRANSLATIONS: Partial<
  Record<Language, Record<string, PuzzleTranslation>>
> = {
  es: PUZZLES_ES,
  fr: PUZZLES_FR,
  zh: PUZZLES_ZH,
  ja: PUZZLES_JA,
  sv: PUZZLES_SV,
  no: PUZZLES_NO,
  it: PUZZLES_IT,
  ar: PUZZLES_AR,
  ru: PUZZLES_RU,
};
