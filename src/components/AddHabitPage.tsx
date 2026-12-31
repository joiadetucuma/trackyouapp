import { Plus } from 'lucide-react';
import { ADD_PAGE_GRADIENT } from '../data/themes';

interface AddHabitPageProps {
  habitCount: number;
  onOpenCreate: () => void;
}

export function AddHabitPage({ habitCount, onOpenCreate }: AddHabitPageProps) {
  return (
    <div
      className="habit-slide relative min-h-full w-full flex items-center justify-center px-6 pb-20"
      style={{ backgroundImage: ADD_PAGE_GRADIENT }}
    >
      <div className="flex flex-col items-center text-center max-w-sm">
        <button
          type="button"
          onClick={onOpenCreate}
          aria-label="Adicionar novo hábito"
          className="group relative h-24 w-24 sm:h-28 sm:w-28 rounded-full bg-white/85 backdrop-blur-md flex items-center justify-center shadow-[0_18px_50px_rgba(28,25,23,0.09)] transition-all duration-200 hover:scale-105 hover:bg-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900"
        >
          <Plus className="h-10 w-10 sm:h-11 sm:w-11 text-stone-900 stroke-[1.75] transition-transform duration-200 group-hover:rotate-90" />
        </button>

        <h2 className="mt-7 font-display text-2xl sm:text-3xl font-medium tracking-tight text-stone-900 [text-wrap:balance]">
          {habitCount === 0 ? 'Criar primeiro hábito' : 'Novo hábito'}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
          Escolha um nome, uma paleta de cor harmoniosa e registre o motivo pelo qual você está
          começando.
        </p>
      </div>
    </div>
  );
}
