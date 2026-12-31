import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Home, Plus } from 'lucide-react';
import { useHabitStore } from '../context/HabitStoreContext';
import { getThemeById, HOME_PAGE_GRADIENT } from '../data/themes';
import type { Habit, HabitFormInput } from '../types/habit';
import { AuthGate } from './AuthGate';
import { HomePage } from './HomePage';
import { HabitPage } from './HabitPage';
import { AddHabitPage } from './AddHabitPage';
import { HabitFormModal } from './HabitFormModal';

export function HabitCarouselApp() {
  const {
    user,
    authReady,
    loadingData,
    habits,
    currentYear,
    selectedYear,
    loadingYear,
    completedByHabit,
    toast,
    setSelectedYear,
    createHabit,
    updateHabit,
    deleteHabit,
    toggleHabitDate,
    dismissToast,
  } = useHabitStore();

  const carouselRef = useRef<HTMLDivElement>(null);
  const [activePage, setActivePage] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const pendingNavigateIndexRef = useRef<number | null>(null);

  // Page 0 = Home, Pages 1..N = Habits, Page N+1 = Add (+) [always last]
  const totalPages = habits.length + 2;
  const addPageIndex = habits.length + 1;

  const scrollToPage = useCallback((pageIndex: number, behavior: ScrollBehavior = 'smooth') => {
    const el = carouselRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(pageIndex, el.children.length - 1));
    el.scrollTo({
      left: clamped * el.clientWidth,
      behavior,
    });
    setActivePage(clamped);
  }, []);

  // Keep activePage synced when the user swipes horizontally
  const handleCarouselScroll = useCallback(() => {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    setActivePage((prev) => (prev !== nextIdx ? nextIdx : prev));
  }, []);

  // Execute deferred navigation right after a newly created habit mounts
  useEffect(() => {
    if (pendingNavigateIndexRef.current !== null) {
      const target = pendingNavigateIndexRef.current;
      pendingNavigateIndexRef.current = null;
      requestAnimationFrame(() => {
        scrollToPage(target, 'smooth');
      });
    }
  }, [habits.length, scrollToPage]);

  // Keep scroll aligned on window resize
  useEffect(() => {
    const handleResize = () => {
      const el = carouselRef.current;
      if (!el) return;
      el.scrollTo({
        left: activePage * el.clientWidth,
        behavior: 'auto',
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activePage]);

  // Keyboard arrow navigation when not typing in inputs or modal
  useEffect(() => {
    if (!user || modalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowRight' && activePage < totalPages - 1) {
        e.preventDefault();
        scrollToPage(activePage + 1);
      } else if (e.key === 'ArrowLeft' && activePage > 0) {
        e.preventDefault();
        scrollToPage(activePage - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user, modalOpen, activePage, totalPages, scrollToPage]);

  const handleOpenCreate = () => {
    setEditingHabit(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setModalOpen(true);
  };

  const handleModalSubmit = async (input: HabitFormInput) => {
    if (editingHabit) {
      const ok = await updateHabit(editingHabit.id, input);
      if (ok) {
        setModalOpen(false);
        setEditingHabit(null);
      }
    } else {
      const created = await createHabit(input);
      if (created) {
        // New habit takes index `habits.length + 1` (1-based after Home), pushing '+' to the very last page
        pendingNavigateIndexRef.current = habits.length + 1;
        setModalOpen(false);
      }
    }
  };

  const handleDeleteHabit = async (habitId: string) => {
    const idx = habits.findIndex((h) => h.id === habitId);
    const ok = await deleteHabit(habitId);
    if (ok) {
      // Navigate smoothly to previous page (or Home if first habit was deleted)
      const fallbackSlide = Math.max(0, idx);
      pendingNavigateIndexRef.current = fallbackSlide;
    }
  };

  if (!authReady) {
    return (
      <div
        className="h-screen w-full flex items-center justify-center"
        style={{ backgroundImage: HOME_PAGE_GRADIENT }}
      >
        <div className="h-8 w-8 rounded-full border-2 border-stone-900/15 border-t-stone-900 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthGate />;
  }

  if (loadingData) {
    return (
      <div
        className="h-screen w-full flex flex-col items-center justify-center gap-3 px-6"
        style={{ backgroundImage: HOME_PAGE_GRADIENT }}
      >
        <div className="h-8 w-8 rounded-full border-2 border-stone-900/15 border-t-stone-900 animate-spin" />
        <p className="text-sm text-stone-600">Sincronizando seus hábitos...</p>
      </div>
    );
  }

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      {/* Horizontal right-to-left swipe carousel */}
      <main
        ref={carouselRef}
        onScroll={handleCarouselScroll}
        className="habit-carousel h-full w-full"
        aria-label="Páginas de hábitos"
      >
        {/* Page 0: Home */}
        <HomePage
          onNavigateToHabit={(habitIdx) => scrollToPage(habitIdx + 1)}
          onNavigateToAdd={() => scrollToPage(addPageIndex)}
        />

        {/* Pages 1..N: Individual themed habit pages */}
        {habits.map((habit) => (
          <HabitPage
            key={habit.id}
            habit={habit}
            year={selectedYear}
            currentYear={currentYear}
            loadingYear={loadingYear}
            completedDates={completedByHabit[habit.id] ?? new Set<string>()}
            onChangeYear={setSelectedYear}
            onToggleDate={(dateKey) => void toggleHabitDate(habit.id, dateKey)}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteHabit}
          />
        ))}

        {/* Always-last page: "+" page to create a new habit */}
        <AddHabitPage habitCount={habits.length} onOpenCreate={handleOpenCreate} />
      </main>

      {/* Desktop side navigation arrows (hidden on small touch viewports) */}
      {activePage > 0 && (
        <button
          type="button"
          onClick={() => scrollToPage(activePage - 1)}
          aria-label="Página anterior"
          className="hidden md:flex fixed left-4 top-1/2 -translate-y-1/2 z-30 h-11 w-11 items-center justify-center rounded-full bg-white/75 backdrop-blur-md text-stone-700 shadow-[0_6px_20px_rgba(28,25,23,0.08)] transition-all hover:bg-white hover:text-stone-900 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-stone-900"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}

      {activePage < totalPages - 1 && (
        <button
          type="button"
          onClick={() => scrollToPage(activePage + 1)}
          aria-label="Próxima página"
          className="hidden md:flex fixed right-4 top-1/2 -translate-y-1/2 z-30 h-11 w-11 items-center justify-center rounded-full bg-white/75 backdrop-blur-md text-stone-700 shadow-[0_6px_20px_rgba(28,25,23,0.08)] transition-all hover:bg-white hover:text-stone-900 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-stone-900"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}

      {/* Compact bottom page indicator dock (keeps sticky chrome well under 15% mobile cap) */}
      <nav
        aria-label="Navegação entre páginas"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[92vw]"
      >
        <div className="flex items-center gap-1 rounded-full bg-white/80 backdrop-blur-md px-2.5 py-1.5 shadow-[0_8px_28px_rgba(28,25,23,0.1)] overflow-x-auto">
          {/* Home page indicator */}
          <button
            type="button"
            onClick={() => scrollToPage(0)}
            aria-label="Início"
            aria-current={activePage === 0 ? 'page' : undefined}
            title="Início"
            className={`min-h-[34px] min-w-[34px] flex items-center justify-center rounded-full transition-colors ${
              activePage === 0
                ? 'bg-stone-900 text-white'
                : 'text-stone-500 hover:bg-stone-900/5 hover:text-stone-900'
            }`}
          >
            <Home className="h-3.5 w-3.5" />
          </button>

          {/* Individual habit page dots tinted with each habit's harmonious color */}
          {habits.map((habit, idx) => {
            const pageIdx = idx + 1;
            const isActive = activePage === pageIdx;
            const theme = getThemeById(habit.themeId);
            return (
              <button
                key={habit.id}
                type="button"
                onClick={() => scrollToPage(pageIdx)}
                aria-label={habit.name}
                aria-current={isActive ? 'page' : undefined}
                title={habit.name}
                className="min-h-[34px] min-w-[26px] px-1 flex items-center justify-center rounded-full transition-transform active:scale-90 focus-visible:outline-2 focus-visible:outline-stone-900"
              >
                <span
                  className="block rounded-full transition-all duration-200"
                  style={{
                    width: isActive ? 20 : 8,
                    height: 8,
                    backgroundColor: theme.accentHex,
                    opacity: isActive ? 1 : 0.45,
                  }}
                />
              </button>
            );
          })}

          {/* Always-last "+" page indicator */}
          <button
            type="button"
            onClick={() => scrollToPage(addPageIndex)}
            aria-label="Adicionar novo hábito"
            aria-current={activePage === addPageIndex ? 'page' : undefined}
            title="Novo hábito"
            className={`min-h-[34px] min-w-[34px] flex items-center justify-center rounded-full transition-colors ${
              activePage === addPageIndex
                ? 'bg-stone-900 text-white'
                : 'text-stone-500 hover:bg-stone-900/5 hover:text-stone-900'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </nav>

      {/* Subtle status toast */}
      {toast && (
        <div
          role="status"
          onClick={dismissToast}
          className={`fixed bottom-16 left-1/2 -translate-x-1/2 z-40 cursor-pointer rounded-2xl px-4 py-2.5 text-xs font-medium shadow-lg backdrop-blur-md transition-all whitespace-nowrap ${
            toast.tone === 'error'
              ? 'bg-rose-800/95 text-white'
              : 'bg-stone-900/90 text-white'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Create / Edit habit modal */}
      <HabitFormModal
        open={modalOpen}
        editingHabit={editingHabit}
        onClose={() => {
          setModalOpen(false);
          setEditingHabit(null);
        }}
        onSubmit={handleModalSubmit}
      />
    </div>
  );
}
