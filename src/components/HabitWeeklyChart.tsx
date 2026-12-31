import { useMemo } from 'react';
import type { HabitTheme } from '../types/habit';
import { getCurrentWeekDays } from '../utils/dates';

interface HabitWeeklyChartProps {
  theme: HabitTheme;
  completedDates: Set<string>;
  onToggleDate: (dateKey: string) => void;
}

export function HabitWeeklyChart({
  theme,
  completedDates,
  onToggleDate,
}: HabitWeeklyChartProps) {
  const weekDays = useMemo(() => getCurrentWeekDays(), []);

  const doneCount = useMemo(
    () => weekDays.reduce((acc, day) => acc + (completedDates.has(day.dateKey) ? 1 : 0), 0),
    [weekDays, completedDates]
  );

  return (
    <section
      aria-label="Progresso semanal do hábito"
      className="rounded-3xl bg-white/80 backdrop-blur-md p-5 sm:p-6 shadow-[0_10px_32px_rgba(28,25,23,0.05)]"
    >
      <div className="flex items-baseline justify-between gap-2 mb-5">
        <h2 className="font-display text-base font-medium text-stone-900">Esta semana</h2>
        <span className="font-mono text-xs text-stone-500 tabular-nums">
          <strong className="text-stone-900 font-medium">{doneCount}/7</strong> dias
        </span>
      </div>

      <div className="grid grid-cols-7 gap-2 items-end h-28">
        {weekDays.map((day) => {
          const isDone = completedDates.has(day.dateKey);
          return (
            <button
              key={day.dateKey}
              type="button"
              onClick={() => onToggleDate(day.dateKey)}
              aria-pressed={isDone}
              aria-label={`${day.label} dia ${day.dayNumber}: ${isDone ? 'Feito' : 'Não feito'}`}
              className="group flex flex-col items-center justify-end h-full gap-2 rounded-xl py-1 transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-stone-900"
            >
              <div
                className="w-full max-w-[26px] flex-1 rounded-full p-1 flex items-end justify-center transition-colors"
                style={{ backgroundColor: theme.barTrackHex }}
              >
                <div
                  className="w-full rounded-full transition-all duration-200"
                  style={{
                    height: isDone ? '100%' : '18%',
                    backgroundColor: isDone ? theme.accentHex : 'rgba(28,25,23,0.14)',
                  }}
                />
              </div>
              <div className="flex flex-col items-center leading-tight">
                <span
                  className={`text-[11px] ${
                    day.isToday ? 'font-semibold text-stone-900' : 'text-stone-500'
                  }`}
                >
                  {day.label}
                </span>
                <span className="font-mono text-[10px] text-stone-400 tabular-nums">
                  {day.dayNumber}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
