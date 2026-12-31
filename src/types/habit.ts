export type ThemeId =
  | 'sunset-apricot'
  | 'peach-rose'
  | 'lavender-mist'
  | 'matcha-sage'
  | 'ocean-mint'
  | 'berry-dusk'
  | 'golden-honey'
  | 'sky-lilac';

export type ProgressPeriod = 'week' | 'month' | 'year';

export interface HabitTheme {
  id: ThemeId;
  name: string;
  defaultCategory: string;
  pageGradient: string;
  swatchGradient: string;
  accentHex: string;
  accentHoverHex: string;
  emptySquareHex: string;
  ringHex: string;
  barTrackHex: string;
}

export interface Habit {
  id: string;
  ownerId: string;
  name: string;
  reason: string;
  themeId: ThemeId;
  category: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HabitFormInput {
  name: string;
  reason: string;
  themeId: ThemeId;
  category: string;
}

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  GREETING_NAME_MAX: 60,
  HABIT_NAME_MIN: 1,
  HABIT_NAME_MAX: 60,
  HABIT_REASON_MAX: 280,
  HABIT_CATEGORY_MIN: 1,
  HABIT_CATEGORY_MAX: 40,
  MAX_DATES_PER_YEAR: 366,
} as const;
