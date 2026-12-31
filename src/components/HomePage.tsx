import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, LogOut, Plus } from 'lucide-react';
import { getThemeById, HOME_PAGE_GRADIENT } from '../data/themes';
import { useHabitStore } from '../context/HabitStoreContext';
import { OverviewProgressChart } from './OverviewProgressChart';
import {
  formatPortugueseDate,
  getCurrentWeekDays,
  getTodayKey,
} from '../utils/dates';
import { VALIDATION_LIMITS, type ProgressPeriod } from '../types/habit';

interface HomePageProps {
  onNavigateToHabit: (habitIndex: number) => void;
  onNavigateToAdd: () => void;
}

const PERIOD_OPTIONS: { id: ProgressPeriod; label: string }[] = [
  { id: 'week', label: 'Semana' },
  { id: 'month', label: 'Mês' },
  { id: 'year', label: 'Ano' },
];

export function HomePage({ onNavigateToHabit, onNavigateToAdd }: HomePageProps) {
  const {
    greetingName,
    habits,
    currentYear,
    selectedYear,
    loadingYear,
    completedByHabit,
    setSelectedYear,
    saveGreetingName,
    toggleHabitDate,
    signOut,
  } = useHabitStore();

  const [period, setPeriod] = useState<ProgressPeriod>('week');
  const [nameDraft, setNameDraft] = useState(greetingName);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNameDraft(greetingName);
  }, [greetingName]);

  const todayKey = useMemo(() => getTodayKey(), []);
  const todayLabel = useMemo(() => formatPortugueseDate(todayKey), [todayKey]);
  const weekDays = useMemo(() => getCurrentWeekDays(), []);

  const doneTodayCount = useMemo(() => {
    return habits.reduce((acc, h) => acc + (completedByHabit[h.id]?.has(todayKey) ? 1 : 0), 0);
  }, [habits, completedByHabit, todayKey]);

  const handleNameBlur = () => {
    void saveGreetingName(nameDraft);
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      inputRef.current?.blur();
    }
  };

  return (
    <div
      className="habit-slide relative min-h-full w-full"
      style={{ backgroundImage: HOME_PAGE_GRADIENT }}
    >
      <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 pt-5 pb-24 sm:px-8 sm:pt-7 lg:px-12">
        {/* Top bar: subtle date on left, discreet Week / Month / Year progress options + account on top-right */}
        <header className="flex items-center justify-between gap-4">
          <p className="text-xs font-medium text-stone-500 whitespace-nowrap truncate">
            {todayLabel}
          </p>

          <div className="flex items-center gap-2 shrink-0">
            <div
              role="tablist"
              aria-label="Período do progresso"
              className="inline-flex items-center gap-0.5 rounded-xl bg-white/65 p-1 backdrop-blur-md shadow-[0_2px_10px_rgba(28,25,23,0.04)]"
            >
              {PERIOD_OPTIONS.map((opt) => {
                const active = period === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPeriod(opt.id)}
                    className={`min-h-[32px] px-2.5 sm:px-3 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-stone-900 ${
                      active
                        ? 'bg-stone-900 text-white shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={signOut}
              title="Sair da conta"
              aria-label="Sair da conta"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-stone-500 transition-colors hover:bg-white/60 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-stone-900"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Greeting Hero: "Olá, [editable saved name]" */}
        <section className="mt-8 sm:mt-11">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-stone-900">
              Olá,
            </h1>
            <input
              ref={inputRef}
              type="text"
              value={nameDraft}
              onChange={(e) =>
                setNameDraft(e.target.value.slice(0, VALIDATION_LIMITS.GREETING_NAME_MAX))
              }
              onBlur={handleNameBlur}
              onKeyDown={handleNameKeyDown}
              placeholder="seu nome"
              aria-label="Seu nome"
              maxLength={VALIDATION_LIMITS.GREETING_NAME_MAX}
              className="font-display min-w-[140px] max-w-full flex-1 bg-transparent text-3xl sm:text-5xl font-medium tracking-tight text-stone-900 placeholder:text-stone-400/75 border-b border-stone-900/15 pb-0.5 transition-colors focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-2 text-sm text-stone-600">
            {habits.length > 0 ? (
              <>
                <span className="font-mono tabular-nums text-stone-900 font-medium">
                  {doneTodayCount}/{habits.length}
                </span>
                <span>concluídos hoje</span>
                <span aria-hidden="true">·</span>
                <span>deslize para a esquerda para explorar seus hábitos</span>
              </>
            ) : (
              <span>deslize da direita para a esquerda para criar seu primeiro hábito</span>
            )}
          </div>
        </section>

        {/* Main responsive grid: Progress chart + Habit summary */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <OverviewProgressChart
              period={period}
              habits={habits}
              completedByHabit={completedByHabit}
              currentYear={currentYear}
              selectedYear={selectedYear}
              loadingYear={loadingYear}
              onChangeYear={setSelectedYear}
            />
          </div>

          <section
            aria-label="Resumo dos hábitos"
            className="lg:col-span-5 rounded-3xl bg-white/80 backdrop-blur-md p-6 sm:p-7 shadow-[0_10px_36px_rgba(28,25,23,0.05)]"
          >
            <div className="flex items-baseline justify-between gap-2 mb-4">
              <h2 className="font-display text-lg font-medium text-stone-900">Seus hábitos</h2>
              <span className="font-mono text-xs text-stone-500 tabular-nums">
                {habits.length} {habits.length === 1 ? 'ativo' : 'ativos'}
              </span>
            </div>

            {habits.length === 0 ? (
              <div className="py-8 flex flex-col items-center text-center">
                <p className="text-sm text-stone-600 leading-relaxed max-w-xs">
                  Comece escolhendo um hábito, sua cor e o motivo pelo qual ele importa para você.
                </p>
                <button
                  type="button"
                  onClick={onNavigateToAdd}
                  className="mt-6 min-h-[44px] inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition-transform hover:bg-stone-800 active:scale-[0.98]"
                >
                  <Plus className="h-4 w-4" />
                  <span className="whitespace-nowrap">Adicionar primeiro hábito</span>
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-stone-900/[0.06]">
                {habits.map((habit, index) => {
                  const theme = getThemeById(habit.themeId);
                  const dateSet = completedByHabit[habit.id] ?? new Set<string>();
                  const isDoneToday = dateSet.has(todayKey);
                  const weekDone = weekDays.reduce(
                    (acc, d) => acc + (dateSet.has(d.dateKey) ? 1 : 0),
                    0
                  );

                  return (
                    <li key={habit.id} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        {/* Quick today square toggle (auto-saves on click) */}
                        <button
                          type="button"
                          onClick={() => void toggleHabitDate(habit.id, todayKey)}
                          aria-pressed={isDoneToday}
                          aria-label={
                            isDoneToday
                              ? `Desmarcar ${habit.name} hoje`
                              : `Marcar ${habit.name} como feito hoje`
                          }
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl transition-transform duration-150 active:scale-90 focus-visible:outline-2 focus-visible:outline-stone-900"
                        >
                          <span
                            className="h-7 w-7 rounded-lg flex items-center justify-center transition-colors duration-150"
                            style={{
                              backgroundColor: isDoneToday
                                ? theme.accentHex
                                : theme.emptySquareHex,
                            }}
                          >
                            {isDoneToday && <Check className="h-4 w-4 text-white stroke-[2.5]" />}
                          </span>
                        </button>

                        {/* Habit info button -> jumps directly to habit page */}
                        <button
                          type="button"
                          onClick={() => onNavigateToHabit(index)}
                          className="min-h-[44px] flex-1 min-w-0 flex items-center justify-between gap-3 text-left rounded-xl px-1.5 py-1 transition-colors hover:bg-stone-900/[0.03] focus-visible:outline-2 focus-visible:outline-stone-900"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-stone-900 truncate">
                              {habit.name}
                            </p>
                            <p className="text-xs text-stone-500 flex items-center gap-1.5 truncate">
                              <span className="truncate">{habit.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums whitespace-nowrap">
                                {weekDone}/7 semana
                              </span>
                            </p>
                          </div>

                          <ArrowRight className="h-4 w-4 shrink-0 text-stone-400" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
