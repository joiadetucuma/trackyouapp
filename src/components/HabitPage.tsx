import { useMemo, useState } from 'react';
import { Check, Pencil, Trash2 } from 'lucide-react';
import { getThemeById } from '../data/themes';
import type { Habit } from '../types/habit';
import { calculateCurrentStreak, getTodayKey } from '../utils/dates';
import { HabitWeeklyChart } from './HabitWeeklyChart';
import { HabitYearGrid } from './HabitYearGrid';

interface HabitPageProps {
  habit: Habit;
  year: number;
  currentYear: number;
  loadingYear: boolean;
  completedDates: Set<string>;
  onChangeYear: (year: number) => void;
  onToggleDate: (dateKey: string) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habitId: string) => Promise<void>;
}

export function HabitPage({
  habit,
  year,
  currentYear,
  loadingYear,
  completedDates,
  onChangeYear,
  onToggleDate,
  onEdit,
  onDelete,
}: HabitPageProps) {
  const theme = useMemo(() => getThemeById(habit.themeId), [habit.themeId]);
  const todayKey = useMemo(() => getTodayKey(), []);
  const isDoneToday = completedDates.has(todayKey);
  const streak = useMemo(() => calculateCurrentStreak(completedDates), [completedDates]);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(habit.id);
    } finally {
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <div
      className="habit-slide relative min-h-full w-full"
      style={{ backgroundImage: theme.pageGradient }}
    >
      <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 pt-5 pb-24 sm:px-8 sm:pt-7 lg:px-12">
        {/* Top quiet metadata + edit/delete controls */}
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-stone-600 min-w-0">
            <span className="font-medium text-stone-800 truncate">{habit.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums whitespace-nowrap">
              {streak === 0
                ? 'sem sequência ativa'
                : `${streak} ${streak === 1 ? 'dia seguido' : 'dias seguidos'}`}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {confirmingDelete ? (
              <div className="flex items-center gap-1.5 rounded-xl bg-white/85 px-2.5 py-1 backdrop-blur-md shadow-xs">
                <span className="text-xs text-stone-700 whitespace-nowrap">Excluir?</span>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="min-h-[32px] px-2.5 rounded-lg bg-rose-700 text-xs font-medium text-white hover:bg-rose-800 disabled:opacity-60 whitespace-nowrap"
                >
                  {deleting ? 'Removendo...' : 'Sim'}
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmingDelete(false)}
                  className="min-h-[32px] px-2.5 rounded-lg text-xs font-medium text-stone-600 hover:text-stone-900 whitespace-nowrap"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(habit)}
                  aria-label={`Editar hábito ${habit.name}`}
                  title="Editar hábito"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-600 transition-colors hover:bg-white/60 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-stone-900"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  aria-label={`Excluir hábito ${habit.name}`}
                  title="Excluir hábito"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-600 transition-colors hover:bg-white/60 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-stone-900"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </header>

        {/* Responsive 2-column desktop / stacked mobile layout */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left column: Title, Reason, Today CTA, Minimalist Weekly Chart */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-medium tracking-tight text-stone-900 leading-tight [text-wrap:balance]">
                {habit.name}
              </h1>

              {habit.reason.trim().length > 0 && (
                <div className="mt-4 rounded-2xl bg-white/60 backdrop-blur-sm px-5 py-4">
                  <p className="text-xs font-medium text-stone-500">Por que comecei</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-800 whitespace-pre-line">
                    {habit.reason}
                  </p>
                </div>
              )}
            </div>

            {/* Today binary toggle CTA (saves automatically on click) */}
            <button
              type="button"
              onClick={() => onToggleDate(todayKey)}
              aria-pressed={isDoneToday}
              className="w-full min-h-[54px] flex items-center justify-between gap-3 rounded-2xl px-5 py-3.5 text-left transition-all duration-150 active:scale-[0.985] shadow-[0_8px_24px_rgba(28,25,23,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
              style={{
                backgroundColor: isDoneToday ? theme.accentHex : '#1C1917',
                color: '#FFFFFF',
              }}
            >
              <span className="text-sm sm:text-base font-medium whitespace-nowrap">
                {isDoneToday ? 'Concluído hoje' : 'Marcar hoje como feito'}
              </span>
              <span
                className={`h-7 w-7 rounded-lg flex items-center justify-center transition-colors ${
                  isDoneToday ? 'bg-white/20' : 'bg-white/10'
                }`}
              >
                <Check
                  className={`h-4 w-4 transition-opacity ${
                    isDoneToday ? 'opacity-100 stroke-[2.5]' : 'opacity-45'
                  }`}
                />
              </span>
            </button>

            {/* Minimalist Weekly Progress Chart */}
            <HabitWeeklyChart
              theme={theme}
              completedDates={completedDates}
              onToggleDate={onToggleDate}
            />
          </div>

          {/* Right column: Full Year Grid inspired by Image 1 */}
          <div className="lg:col-span-7">
            <HabitYearGrid
              year={year}
              currentYear={currentYear}
              loadingYear={loadingYear}
              theme={theme}
              completedDates={completedDates}
              onChangeYear={onChangeYear}
              onToggleDate={onToggleDate}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
