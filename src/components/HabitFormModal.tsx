import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { getThemeById, HABIT_THEMES } from '../data/themes';
import {
  VALIDATION_LIMITS,
  type Habit,
  type HabitFormInput,
  type ThemeId,
} from '../types/habit';

interface HabitFormModalProps {
  open: boolean;
  editingHabit: Habit | null;
  onClose: () => void;
  onSubmit: (input: HabitFormInput) => Promise<void>;
}

export function HabitFormModal({
  open,
  editingHabit,
  onClose,
  onSubmit,
}: HabitFormModalProps) {
  const [name, setName] = useState('');
  const [themeId, setThemeId] = useState<ThemeId>('lavender-mist');
  const [category, setCategory] = useState('Leitura');
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingHabit) {
      setName(editingHabit.name);
      setThemeId(editingHabit.themeId);
      setCategory(editingHabit.category);
      setCategoryTouched(true);
      setReason(editingHabit.reason);
    } else {
      setName('');
      const initialTheme = HABIT_THEMES[0];
      setThemeId(initialTheme.id);
      setCategory(initialTheme.defaultCategory);
      setCategoryTouched(false);
      setReason('');
    }
    setError(null);
    setSubmitting(false);
  }, [open, editingHabit]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const selectedTheme = getThemeById(themeId);

  const handleSelectTheme = (nextThemeId: ThemeId) => {
    setThemeId(nextThemeId);
    if (!categoryTouched) {
      const nextTheme = getThemeById(nextThemeId);
      setCategory(nextTheme.defaultCategory);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    if (!cleanedName) {
      setError('Digite um nome para o seu hábito.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: cleanedName,
        themeId,
        category: category.trim() || selectedTheme.defaultCategory,
        reason: reason.trim(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/35 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-[0_24px_70px_rgba(28,25,23,0.18)]">
        {/* Subtle drag handle on mobile */}
        <div className="sm:hidden flex justify-center pt-3">
          <div className="h-1.5 w-10 rounded-full bg-stone-300" aria-hidden="true" />
        </div>

        {/* Soft themed preview strip */}
        <div
          className="px-6 pt-5 pb-4 sm:px-7 sm:pt-6 flex items-center justify-between gap-4 rounded-t-3xl"
          style={{ backgroundImage: selectedTheme.pageGradient }}
        >
          <div>
            <h2
              id="habit-modal-title"
              className="font-display text-xl sm:text-2xl font-medium text-stone-900"
            >
              {editingHabit ? 'Editar hábito' : 'Novo hábito'}
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              {selectedTheme.name} · {category.trim() || selectedTheme.defaultCategory}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Fechar"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/70 text-stone-700 transition-colors hover:bg-white hover:text-stone-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6 sm:px-7 space-y-6">
          {/* 1. Name field */}
          <div>
            <label
              htmlFor="habit-name-input"
              className="block text-sm font-medium text-stone-800 mb-2"
            >
              Nome do hábito
            </label>
            <input
              id="habit-name-input"
              type="text"
              autoFocus
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value.slice(0, VALIDATION_LIMITS.HABIT_NAME_MAX));
                if (error) setError(null);
              }}
              placeholder="Ex.: Leitura diária, Corrida, Meditação"
              maxLength={VALIDATION_LIMITS.HABIT_NAME_MAX}
              className="w-full min-h-[48px] rounded-2xl border border-stone-200 bg-stone-50/60 px-4 text-sm text-stone-900 placeholder:text-stone-400 transition-colors focus:border-stone-900 focus:bg-white focus:outline-none"
            />
          </div>

          {/* 2. Harmonious Aura Color & Category picker */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <span className="text-sm font-medium text-stone-800">Cor da página e categoria</span>
              <span className="text-xs text-stone-500">{selectedTheme.name}</span>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {HABIT_THEMES.map((theme) => {
                const isSelected = theme.id === themeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => handleSelectTheme(theme.id)}
                    aria-pressed={isSelected}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl p-2 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-stone-900 ${
                      isSelected ? 'bg-stone-100' : 'hover:bg-stone-50'
                    }`}
                  >
                    <span
                      className={`h-11 w-11 rounded-full flex items-center justify-center shadow-xs transition-transform ${
                        isSelected ? 'scale-105 ring-2 ring-stone-900 ring-offset-2' : ''
                      }`}
                      style={{ backgroundImage: theme.swatchGradient }}
                    >
                      {isSelected && (
                        <Check className="h-4 w-4 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] stroke-[2.75]" />
                      )}
                    </span>
                    <span className="text-[11px] text-stone-700 font-medium truncate max-w-full">
                      {theme.defaultCategory}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3">
              <label
                htmlFor="habit-category-input"
                className="block text-xs text-stone-500 mb-1.5"
              >
                Categoria (opcional personalizar)
              </label>
              <input
                id="habit-category-input"
                type="text"
                value={category}
                onChange={(e) => {
                  setCategoryTouched(true);
                  setCategory(e.target.value.slice(0, VALIDATION_LIMITS.HABIT_CATEGORY_MAX));
                }}
                placeholder={selectedTheme.defaultCategory}
                maxLength={VALIDATION_LIMITS.HABIT_CATEGORY_MAX}
                className="w-full min-h-[42px] rounded-xl border border-stone-200 bg-stone-50/60 px-3.5 text-xs text-stone-800 placeholder:text-stone-400 transition-colors focus:border-stone-900 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* 3. Reason field */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="habit-reason-input"
                className="block text-sm font-medium text-stone-800"
              >
                Motivo para começar este hábito
              </label>
              <span className="font-mono text-[11px] text-stone-400 tabular-nums">
                {reason.length}/{VALIDATION_LIMITS.HABIT_REASON_MAX}
              </span>
            </div>
            <textarea
              id="habit-reason-input"
              rows={3}
              value={reason}
              onChange={(e) =>
                setReason(e.target.value.slice(0, VALIDATION_LIMITS.HABIT_REASON_MAX))
              }
              placeholder="Escreva por que este hábito faz sentido para você neste momento..."
              maxLength={VALIDATION_LIMITS.HABIT_REASON_MAX}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-4 py-3 text-sm leading-relaxed text-stone-900 placeholder:text-stone-400 resize-none transition-colors focus:border-stone-900 focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-700" role="alert">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="min-h-[48px] flex-1 rounded-2xl border border-stone-200 px-4 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:opacity-60 whitespace-nowrap"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] flex-[1.5] rounded-2xl px-5 text-sm font-medium text-white shadow-sm transition-all active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
              style={{ backgroundColor: selectedTheme.accentHex }}
            >
              {submitting
                ? 'Salvando...'
                : editingHabit
                  ? 'Salvar alterações'
                  : 'Criar hábito'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
