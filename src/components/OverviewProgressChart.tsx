import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Habit, ProgressPeriod } from '../types/habit';
import {
  buildDateKey,
  getCurrentMonthDays,
  getCurrentWeekDays,
  getDaysInMonth,
  MONTH_SHORT_PT,
} from '../utils/dates';

interface OverviewProgressChartProps {
  period: ProgressPeriod;
  habits: Habit[];
  completedByHabit: Record<string, Set<string>>;
  currentYear: number;
  selectedYear: number;
  loadingYear: boolean;
  onChangeYear: (year: number) => void;
}

export function OverviewProgressChart({
  period,
  habits,
  completedByHabit,
  currentYear,
  selectedYear,
  loadingYear,
  onChangeYear,
}: OverviewProgressChartProps) {
  const totalHabits = habits.length;

  const weekData = useMemo(() => {
    const days = getCurrentWeekDays();
    let totalChecks = 0;
    const items = days.map((day) => {
      let done = 0;
      for (const h of habits) {
        if (completedByHabit[h.id]?.has(day.dateKey)) {
          done += 1;
        }
      }
      totalChecks += done;
      const ratio = totalHabits > 0 ? done / totalHabits : 0;
      return {
        ...day,
        done,
        ratio,
      };
    });
    const possible = totalHabits * 7;
    const pct = possible > 0 ? Math.round((totalChecks / possible) * 100) : 0;
    return { items, totalChecks, possible, pct };
  }, [habits, completedByHabit, totalHabits]);

  const monthData = useMemo(() => {
    const { monthName, days } = getCurrentMonthDays();
    let totalChecks = 0;
    let activeDays = 0;
    const items = days.map((day) => {
      let done = 0;
      for (const h of habits) {
        if (completedByHabit[h.id]?.has(day.dateKey)) {
          done += 1;
        }
      }
      totalChecks += done;
      if (done > 0) activeDays += 1;
      const ratio = totalHabits > 0 ? done / totalHabits : 0;
      return {
        ...day,
        done,
        ratio,
      };
    });
    const possible = totalHabits * days.length;
    const pct = possible > 0 ? Math.round((totalChecks / possible) * 100) : 0;
    return { monthName, items, totalChecks, activeDays, pct };
  }, [habits, completedByHabit, totalHabits]);

  const yearData = useMemo(() => {
    let totalChecks = 0;
    let totalPossible = 0;
    const items = MONTH_SHORT_PT.map((label, monthIndex) => {
      const daysInMonth = getDaysInMonth(selectedYear, monthIndex);
      let done = 0;
      for (let day = 1; day <= daysInMonth; day++) {
        const key = buildDateKey(selectedYear, monthIndex, day);
        for (const h of habits) {
          if (completedByHabit[h.id]?.has(key)) {
            done += 1;
          }
        }
      }
      const possible = totalHabits * daysInMonth;
      totalChecks += done;
      totalPossible += possible;
      const ratio = possible > 0 ? done / possible : 0;
      return {
        label,
        monthIndex,
        done,
        ratio,
      };
    });
    const pct = totalPossible > 0 ? Math.round((totalChecks / totalPossible) * 100) : 0;
    return { items, totalChecks, pct };
  }, [habits, completedByHabit, totalHabits, selectedYear]);

  const headerTitle =
    period === 'week'
      ? 'Progresso semanal'
      : period === 'month'
        ? `Progresso de ${monthData.monthName}`
        : 'Progresso anual';

  const headerMetric =
    period === 'week'
      ? `${weekData.pct}% · ${weekData.totalChecks} ${weekData.totalChecks === 1 ? 'registro' : 'registros'}`
      : period === 'month'
        ? `${monthData.pct}% · ${monthData.totalChecks} ${monthData.totalChecks === 1 ? 'registro' : 'registros'}`
        : `${yearData.pct}% · ${yearData.totalChecks} ${yearData.totalChecks === 1 ? 'registro' : 'registros'}`;

  return (
    <section
      aria-label={headerTitle}
      className="rounded-3xl bg-white/80 backdrop-blur-md p-6 sm:p-7 shadow-[0_10px_36px_rgba(28,25,23,0.05)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <div className="flex items-center gap-2.5">
          <h2 className="font-display text-lg font-medium text-stone-900">{headerTitle}</h2>
          {period === 'year' && (
            <div
              className="inline-flex items-center gap-0.5 rounded-lg bg-stone-900/[0.04] px-1 py-0.5"
              aria-label="Selecionar ano"
            >
              <button
                type="button"
                onClick={() => onChangeYear(selectedYear - 1)}
                disabled={selectedYear <= 2020 || loadingYear}
                aria-label="Ano anterior"
                className="h-6 w-6 flex items-center justify-center rounded-md text-stone-500 transition-colors hover:bg-white/80 hover:text-stone-900 disabled:opacity-30"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="px-1.5 font-mono text-xs font-medium text-stone-700 tabular-nums">
                {selectedYear}
              </span>
              <button
                type="button"
                onClick={() => onChangeYear(selectedYear + 1)}
                disabled={selectedYear >= currentYear || loadingYear}
                aria-label="Próximo ano"
                className="h-6 w-6 flex items-center justify-center rounded-md text-stone-500 transition-colors hover:bg-white/80 hover:text-stone-900 disabled:opacity-30"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
        <p className="font-mono text-xs text-stone-500 tabular-nums">
          {period === 'year' && loadingYear ? 'Carregando...' : headerMetric}
        </p>
      </div>

      {totalHabits === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm text-stone-500">
            Seus gráficos de progresso aparecerão aqui assim que você criar o primeiro hábito.
          </p>
        </div>
      ) : period === 'week' ? (
        <div className="grid grid-cols-7 gap-2.5 sm:gap-4 items-end h-40 pt-2">
          {weekData.items.map((item) => {
            const barHeight = item.ratio > 0 ? Math.max(14, Math.round(item.ratio * 100)) : 6;
            return (
              <div key={item.dateKey} className="flex flex-col items-center h-full justify-end gap-2">
                <span className="font-mono text-[11px] text-stone-400 tabular-nums">
                  {item.done > 0 ? `${item.done}/${totalHabits}` : ''}
                </span>
                <div className="w-full max-w-[34px] flex-1 flex items-end justify-center rounded-full bg-stone-900/[0.05] p-1">
                  <div
                    className="w-full rounded-full transition-all duration-200"
                    style={{
                      height: `${barHeight}%`,
                      backgroundColor: item.done > 0 ? '#1C1917' : 'rgba(28,25,23,0.12)',
                      opacity: item.done > 0 ? 0.3 + item.ratio * 0.7 : 0.45,
                    }}
                  />
                </div>
                <div className="flex flex-col items-center leading-tight">
                  <span
                    className={`text-xs ${
                      item.isToday ? 'font-semibold text-stone-900' : 'text-stone-500'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="font-mono text-[10px] text-stone-400 tabular-nums">
                    {item.dayNumber}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : period === 'month' ? (
        <div>
          <div className="flex items-end gap-[3px] sm:gap-1.5 h-36 pt-2">
            {monthData.items.map((item) => {
              const barHeight = item.ratio > 0 ? Math.max(16, Math.round(item.ratio * 100)) : 6;
              return (
                <div
                  key={item.dateKey}
                  className="flex-1 h-full flex flex-col justify-end items-center group"
                  title={`Dia ${item.dayNumber}: ${item.done}/${totalHabits} hábitos`}
                >
                  <div
                    className="w-full rounded-full transition-all duration-200"
                    style={{
                      height: `${barHeight}%`,
                      backgroundColor: item.done > 0 ? '#1C1917' : 'rgba(28,25,23,0.11)',
                      opacity: item.done > 0 ? 0.35 + item.ratio * 0.65 : 0.55,
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-stone-400 tabular-nums">
            <span>01</span>
            <span>10</span>
            <span>20</span>
            <span>{monthData.items.length}</span>
          </div>
          <p className="mt-3 text-xs text-stone-500">
            <span className="font-mono tabular-nums text-stone-700">{monthData.activeDays}</span>{' '}
            {monthData.activeDays === 1 ? 'dia com progresso' : 'dias com progresso'} neste mês.
          </p>
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-12 gap-1.5 sm:gap-2.5 items-end h-40 pt-2">
            {yearData.items.map((item) => {
              const barHeight = item.ratio > 0 ? Math.max(14, Math.round(item.ratio * 100)) : 6;
              return (
                <div
                  key={item.label}
                  className="flex flex-col items-center h-full justify-end gap-2"
                  title={`${item.label}: ${item.done} conclusões (${Math.round(item.ratio * 100)}%)`}
                >
                  <div className="w-full max-w-[24px] flex-1 flex items-end justify-center rounded-full bg-stone-900/[0.05] p-0.5">
                    <div
                      className="w-full rounded-full transition-all duration-200"
                      style={{
                        height: `${barHeight}%`,
                        backgroundColor: item.done > 0 ? '#1C1917' : 'rgba(28,25,23,0.12)',
                        opacity: item.done > 0 ? 0.35 + item.ratio * 0.65 : 0.45,
                      }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-stone-500">
                    {item.label.slice(0, 3)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
