export const MONTH_INITIALS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'] as const;

export const MONTH_SHORT_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
] as const;

export const MONTH_FULL_PT = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const;

export const WEEKDAY_SHORT_PT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] as const;

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function formatLocalDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function buildDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function getTodayDate(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function getTodayKey(): string {
  return formatLocalDate(getTodayDate());
}

export function getCurrentYear(): number {
  return getTodayDate().getFullYear();
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export interface WeekDayInfo {
  dateKey: string;
  label: string;
  dayNumber: number;
  isToday: boolean;
}

/**
 * Returns Monday -> Sunday of the current week in local time.
 */
export function getCurrentWeekDays(): WeekDayInfo[] {
  const today = getTodayDate();
  const todayKey = formatLocalDate(today);
  // JS getDay(): 0 = Sun, 1 = Mon, ..., 6 = Sat -> convert to 0 = Mon .. 6 = Sun
  const mondayOffset = (today.getDay() + 6) % 7;
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - mondayOffset);

  return WEEKDAY_SHORT_PT.map((label, idx) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
    const key = formatLocalDate(d);
    return {
      dateKey: key,
      label,
      dayNumber: d.getDate(),
      isToday: key === todayKey,
    };
  });
}

export interface MonthDayInfo {
  dateKey: string;
  dayNumber: number;
  isToday: boolean;
}

/**
 * Returns all days 1..N of the current month in local time.
 */
export function getCurrentMonthDays(): {
  year: number;
  monthIndex: number;
  monthName: string;
  days: MonthDayInfo[];
} {
  const today = getTodayDate();
  const year = today.getFullYear();
  const monthIndex = today.getMonth();
  const todayKey = formatLocalDate(today);
  const count = getDaysInMonth(year, monthIndex);

  const days: MonthDayInfo[] = [];
  for (let day = 1; day <= count; day++) {
    const key = buildDateKey(year, monthIndex, day);
    days.push({
      dateKey: key,
      dayNumber: day,
      isToday: key === todayKey,
    });
  }

  return {
    year,
    monthIndex,
    monthName: MONTH_FULL_PT[monthIndex],
    days,
  };
}

export function formatPortugueseDate(dateKey: string): string {
  const [yStr, mStr, dStr] = dateKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr) - 1;
  const d = Number(dStr);
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return dateKey;
  return `${d} de ${MONTH_FULL_PT[m] ?? ''} de ${y}`;
}

/**
 * Computes the current consecutive streak ending today (or yesterday if today isn't checked yet).
 */
export function calculateCurrentStreak(completedDates: Set<string>): number {
  const today = getTodayDate();
  let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!completedDates.has(formatLocalDate(cursor))) {
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }
  let streak = 0;
  while (completedDates.has(formatLocalDate(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
    if (streak > 366) break;
  }
  return streak;
}
