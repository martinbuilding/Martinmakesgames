import type { Language } from '../types/puzzle';
import { UI_EN_DA_ES_FR } from './i18nPart1';
import { UI_SV_NO_IT_RU } from './i18nPart2';
import { UI_ZH_JA_AR } from './i18nPart3';
import type { Translations } from './i18nTypes';

export const UI_TEXT: Record<Language, Translations> = {
  ...UI_EN_DA_ES_FR,
  ...UI_SV_NO_IT_RU,
  ...UI_ZH_JA_AR,
};
