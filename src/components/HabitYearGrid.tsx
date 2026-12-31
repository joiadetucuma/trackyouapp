import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { HabitTheme } from '../types/habit';
import {
  buildDateKey,
  formatPortugueseDate,
  getDaysInMonth,
  getTodayKey,
  MONTH_INITIALS,
} from '../utils/dates';

interface HabitYearGridProps {
  year: number;
  currentYear: number;
  loadingYear: boolean;
  theme: HabitTheme;
  completedDates: Set<string>;
  onChangeYear: (year: number) => void;
  onToggleDate: (dateKey: string) => void;
}

const DAY_ROWS = Array.from({ length: 31 }, (_, i) => i + 1);

export function HabitYearGrid({
  year,
  currentYear,
  loadingYear,
  theme,
  completedDates,
  onChangeYear,
  onToggleDate,
}: HabitYearGridProps) {
  const todayKey = useMemo(() => getTodayKey(), []);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const monthLengths = useMemo(
    () => MONTH_INITIALS.map((_, monthIdx) => getDaysInMonth(year, monthIdx)),
    [year]
  );

  const totalCompletedInYear = useMemo(() => {
    const prefix = `${year}-`;
    let count = 0;
    completedDates.forEach((d) => {
      if (d.startsWith(prefix)) count += 1;
    });
    return count;
  }, [completedDates, year]);

  const activeInfoDate =
    hoveredDate && hoveredDate.startsWith(`${year}-`)
      ? hoveredDate
      : year === currentYear
        ? todayKey
        : null;
  const activeInfoDone = activeInfoDate ? completedDates.has(activeInfoDate) : false;

  return (
    <section
      aria-label={`Grade anual ${year}`}
      className={`rounded-3xl bg-white/88 backdrop-blur-md p-5 sm:p-6 shadow-[0_12px_40px_rgba(28,25,23,0.06)] transition-opacity duration-150 ${
        loadingYear ? 'opacity-70' : 'opacity-100'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <h2 className="font-display text-base sm:text-lg font-medium text-stone-900">
            Grade anual
          </h2>
          <div
            className="inline-flex items-center gap-0.5 rounded-lg bg-stone-900/[0.04] px-1 py-0.5"
            aria-label="Selecionar ano da grade"
          >
            <button
              type="button"
              onClick={() => onChangeYear(year - 1)}
              disabled={year <= 2020 || loadingYear}
              aria-label="Consultar ano anterior"
              className="h-6 w-6 flex items-center justify-center rounded-md text-stone-500 transition-colors hover:bg-white/85 hover:text-stone-900 disabled:opacity-30"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-1.5 font-mono text-xs font-medium text-stone-700 tabular-nums">
              {year}
            </span>
            <button
              type="button"
              onClick={() => onChangeYear(year + 1)}
              disabled={year >= currentYear || loadingYear}
              aria-label="Avançar ano"
              className="h-6 w-6 flex items-center justify-center rounded-md text-stone-500 transition-colors hover:bg-white/85 hover:text-stone-900 disabled:opacity-30"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <p className="font-mono text-xs text-stone-500 tabular-nums">
          {loadingYear ? (
            'Carregando...'
          ) : activeInfoDate ? (
            <>
              {formatPortugueseDate(activeInfoDate)} ·{' '}
              <span className="text-stone-900 font-medium">
                {activeInfoDone ? 'Feito' : 'Não feito'}
              </span>
            </>
          ) : (
            `${totalCompletedInYear} ${totalCompletedInYear === 1 ? 'dia em' : 'dias em'} ${year}`
          )}
        </p>
      </div>

      {/* Checkaday-inspired 12-month x 31-day Year Grid */}
      <div className="mx-auto w-full max-w-[380px] sm:max-w-[420px]">
        {/* Month initials header */}
        <div className="grid grid-cols-[20px_repeat(12,minmax(0,1fr))] gap-[4px] sm:gap-[5px] mb-1.5 items-center">
          <span aria-hidden="true" />
          {MONTH_INITIALS.map((initial, idx) => (
            <span
              key={`${initial}-${idx}`}
              className="text-center font-mono text-[10px] font-medium text-stone-400 select-none"
            >
              {initial}
            </span>
          ))}
        </div>

        {/* 31 day rows */}
        <div className="flex flex-col gap-[4px] sm:gap-[5px]">
          {DAY_ROWS.map((day) => (
            <div
              key={day}
              className="grid grid-cols-[20px_repeat(12,minmax(0,1fr))] gap-[4px] sm:gap-[5px] items-center"
            >
              <span className="pr-1 text-right font-mono text-[9px] text-stone-400 tabular-nums select-none">
                {day}
              </span>

              {MONTH_INITIALS.map((_, monthIdx) => {
                const exists = day <= monthLengths[monthIdx];
                if (!exists) {
                  return <div key={monthIdx} className="aspect-square w-full" aria-hidden="true" />;
                }

                const dateKey = buildDateKey(year, monthIdx, day);
                const isDone = completedDates.has(dateKey);
                const isToday = dateKey === todayKey;

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => {
                      setHoveredDate(dateKey);
                      onToggleDate(dateKey);
                    }}
                    onMouseEnter={() => setHoveredDate(dateKey)}
                    onFocus={() => setHoveredDate(dateKey)}
                    aria-pressed={isDone}
                    aria-label={`${formatPortugueseDate(dateKey)}: ${isDone ? 'Feito' : 'Não feito'}`}
                    className={`aspect-square w-full rounded-[4px] transition-transform duration-100 hover:scale-110 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 ${
                      isToday ? 'ring-[1.5px] ring-stone-900/80 ring-offset-1' : ''
                    }`}
                    style={{
                      backgroundColor: isDone ? theme.accentHex : theme.emptySquareHex,
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Minimal Checkaday-style bottom legend */}
      <div className="mt-5 pt-4 border-t border-stone-900/[0.06] flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-stone-600">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-[3px] shrink-0"
            style={{ backgroundColor: theme.accentHex }}
            aria-hidden="true"
          />
          <span>Feito</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-[3px] shrink-0"
            style={{ backgroundColor: theme.emptySquareHex }}
            aria-hidden="true"
          />
          <span>Não feito</span>
        </span>
        <span className="font-mono text-stone-500 tabular-nums">
          {totalCompletedInYear} {totalCompletedInYear === 1 ? 'dia concluído' : 'dias concluídos'}
        </span>
      </div>
    </section>
  );
}
