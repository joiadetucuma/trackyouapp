import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { HABIT_THEMES } from '../data/themes';
import { getCurrentYear } from '../utils/dates';
import {
  VALIDATION_LIMITS,
  type Habit,
  type HabitFormInput,
  type ThemeId,
} from '../types/habit';

interface ToastNotice {
  id: number;
  message: string;
  tone: 'neutral' | 'error';
}

interface HabitStoreContextValue {
  user: User | null;
  authReady: boolean;
  loadingData: boolean;
  authBusy: boolean;
  authError: string | null;
  greetingName: string;
  habits: Habit[];
  currentYear: number;
  selectedYear: number;
  loadingYear: boolean;
  /** Map of habitId -> Set of YYYY-MM-DD completed dates across loaded years */
  completedByHabit: Record<string, Set<string>>;
  toast: ToastNotice | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  setSelectedYear: (year: number) => void;
  saveGreetingName: (nextName: string) => Promise<void>;
  createHabit: (input: HabitFormInput) => Promise<Habit | null>;
  updateHabit: (habitId: string, input: HabitFormInput) => Promise<boolean>;
  deleteHabit: (habitId: string) => Promise<boolean>;
  toggleHabitDate: (habitId: string, dateKey: string) => Promise<void>;
  dismissToast: () => void;
}

const HabitStoreContext = createContext<HabitStoreContextValue | null>(null);

const VALID_THEME_IDS = new Set<string>(HABIT_THEMES.map((t) => t.id));
const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function generateSafeHabitId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `habit_${Date.now()}_${rand}`;
}

function sanitizeThemeId(themeId: string): ThemeId {
  return (VALID_THEME_IDS.has(themeId) ? themeId : HABIT_THEMES[0].id) as ThemeId;
}

export function HabitStoreProvider({ children }: { children: React.ReactNode }) {
  const currentYear = useMemo(() => getCurrentYear(), []);
  const [selectedYear, setSelectedYearState] = useState<number>(currentYear);
  const [loadingYear, setLoadingYear] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [greetingName, setGreetingName] = useState('');
  const savedGreetingNameRef = useRef('');
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completedByHabit, setCompletedByHabit] = useState<Record<string, Set<string>>>({});
  const [toast, setToast] = useState<ToastNotice | null>(null);

  // Track which years have already been fetched from Firestore for the current session
  const loadedYearsRef = useRef<Set<number>>(new Set());
  // Track which yearLog docs already exist in Firestore to choose setDoc vs updateDoc
  const existingYearDocsRef = useRef<Set<string>>(new Set());
  // Track latest optimistic date sets synchronously for rapid consecutive clicks
  const completedRef = useRef<Record<string, Set<string>>>({});
  // Serialize Firestore writes per habitId:year to avoid out-of-order overwrites
  const writeQueueRef = useRef<Map<string, Promise<void>>>(new Map());
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: 'neutral' | 'error' = 'neutral') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setGreetingName('');
        savedGreetingNameRef.current = '';
        setHabits([]);
        setCompletedByHabit({});
        completedRef.current = {};
        existingYearDocsRef.current = new Set();
        loadedYearsRef.current = new Set();
        setSelectedYearState(currentYear);
        setLoadingYear(false);
        setLoadingData(false);
      }
    });
    return unsubscribe;
  }, [currentYear]);

  // Load user profile, habits, and current-year logs once authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;
    let cancelled = false;

    async function loadUserWorkspace() {
      setLoadingData(true);
      const userDocPath = `users/${uid}`;
      try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);

        if (cancelled) return;

        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid,
            greetingName: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (!cancelled) {
            setGreetingName('');
            savedGreetingNameRef.current = '';
          }
        } else {
          const data = userSnap.data();
          const storedName = typeof data?.greetingName === 'string' ? data.greetingName : '';
          if (!cancelled) {
            setGreetingName(storedName);
            savedGreetingNameRef.current = storedName;
          }
        }
      } catch (error) {
        if (!cancelled) {
          handleFirestoreError(error, OperationType.GET, userDocPath);
        }
        return;
      }

      const habitsPath = `users/${uid}/habits`;
      try {
        const habitsQuery = query(
          collection(db, 'users', uid, 'habits'),
          where('ownerId', '==', uid),
          limit(50)
        );
        const habitsSnap = await getDocs(habitsQuery);
        if (cancelled) return;

        const loadedHabits: Habit[] = habitsSnap.docs
          .map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              ownerId: String(raw.ownerId ?? uid),
              name: String(raw.name ?? ''),
              reason: String(raw.reason ?? ''),
              themeId: sanitizeThemeId(String(raw.themeId ?? '')),
              category: String(raw.category ?? 'Hábito'),
              order: typeof raw.order === 'number' ? raw.order : 0,
              createdAt: raw.createdAt,
              updatedAt: raw.updatedAt,
            };
          })
          .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

        const nextLogs: Record<string, Set<string>> = {};
        const nextExisting = new Set<string>();
        const yearStr = String(currentYear);

        await Promise.all(
          loadedHabits.map(async (habit) => {
            const yearDocPath = `users/${uid}/habits/${habit.id}/yearLogs/${yearStr}`;
            try {
              const logSnap = await getDoc(
                doc(db, 'users', uid, 'habits', habit.id, 'yearLogs', yearStr)
              );
              if (logSnap.exists()) {
                nextExisting.add(`${habit.id}:${yearStr}`);
                const rawDates = logSnap.data()?.completedDates;
                const validDates = Array.isArray(rawDates)
                  ? rawDates.filter(
                      (item): item is string =>
                        typeof item === 'string' && DATE_KEY_REGEX.test(item)
                    )
                  : [];
                nextLogs[habit.id] = new Set(validDates);
              } else {
                nextLogs[habit.id] = new Set();
              }
            } catch (logError) {
              handleFirestoreError(logError, OperationType.GET, yearDocPath);
            }
          })
        );

        if (!cancelled) {
          existingYearDocsRef.current = nextExisting;
          loadedYearsRef.current = new Set([currentYear]);
          completedRef.current = nextLogs;
          setHabits(loadedHabits);
          setCompletedByHabit(nextLogs);
          setLoadingData(false);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadingData(false);
          handleFirestoreError(error, OperationType.LIST, habitsPath);
        }
      }
    }

    loadUserWorkspace();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, currentYear]);

  // Lazily load yearLogs when switching to a past year not yet cached
  useEffect(() => {
    if (!authReady || !user || loadingData) return;
    if (loadedYearsRef.current.has(selectedYear)) return;

    const uid = user.uid;
    const yearStr = String(selectedYear);
    let cancelled = false;

    async function loadSelectedYear() {
      setLoadingYear(true);
      try {
        const additions: Record<string, string[]> = {};
        await Promise.all(
          habits.map(async (habit) => {
            const yearDocPath = `users/${uid}/habits/${habit.id}/yearLogs/${yearStr}`;
            try {
              const logSnap = await getDoc(
                doc(db, 'users', uid, 'habits', habit.id, 'yearLogs', yearStr)
              );
              if (logSnap.exists()) {
                existingYearDocsRef.current.add(`${habit.id}:${yearStr}`);
                const rawDates = logSnap.data()?.completedDates;
                additions[habit.id] = Array.isArray(rawDates)
                  ? rawDates.filter(
                      (item): item is string =>
                        typeof item === 'string' && DATE_KEY_REGEX.test(item)
                    )
                  : [];
              }
            } catch (logError) {
              handleFirestoreError(logError, OperationType.GET, yearDocPath);
            }
          })
        );

        if (!cancelled) {
          const merged: Record<string, Set<string>> = { ...completedRef.current };
          for (const habit of habits) {
            const nextSet = new Set(merged[habit.id] ?? []);
            const datesToAdd = additions[habit.id] ?? [];
            datesToAdd.forEach((d) => nextSet.add(d));
            merged[habit.id] = nextSet;
          }
          loadedYearsRef.current.add(selectedYear);
          completedRef.current = merged;
          setCompletedByHabit(merged);
          setLoadingYear(false);
        }
      } catch {
        if (!cancelled) {
          setLoadingYear(false);
        }
      }
    }

    loadSelectedYear();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, loadingData, selectedYear, habits]);

  const setSelectedYear = useCallback(
    (year: number) => {
      const clamped = Math.max(2020, Math.min(currentYear, Math.floor(year)));
      setSelectedYearState(clamped);
    },
    [currentYear]
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Não foi possível entrar com o Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Não foi possível concluir o login com Google. Tente novamente.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth);
    } catch {
      showToast('Não foi possível sair agora.', 'error');
    }
  }, [showToast]);

  const saveGreetingName = useCallback(
    async (nextName: string) => {
      const cleaned = nextName.trim().slice(0, VALIDATION_LIMITS.GREETING_NAME_MAX);
      setGreetingName(cleaned);
      if (!user) return;
      if (cleaned === savedGreetingNameRef.current) return;

      const uid = user.uid;
      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          greetingName: cleaned,
          updatedAt: serverTimestamp(),
        });
        savedGreetingNameRef.current = cleaned;
      } catch (error) {
        showToast('Não foi possível salvar seu nome.', 'error');
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, showToast]
  );

  const createHabit = useCallback(
    async (input: HabitFormInput): Promise<Habit | null> => {
      if (!user) return null;
      const uid = user.uid;
      const name = input.name.trim().slice(0, VALIDATION_LIMITS.HABIT_NAME_MAX);
      const reason = input.reason.trim().slice(0, VALIDATION_LIMITS.HABIT_REASON_MAX);
      const themeId = sanitizeThemeId(input.themeId);
      const category = (input.category.trim() || 'Hábito').slice(
        0,
        VALIDATION_LIMITS.HABIT_CATEGORY_MAX
      );

      if (name.length < VALIDATION_LIMITS.HABIT_NAME_MIN) return null;

      const habitId = generateSafeHabitId();
      const nextOrder =
        habits.length > 0 ? Math.min(10000, Math.max(...habits.map((h) => h.order)) + 1) : 0;

      const path = `users/${uid}/habits/${habitId}`;
      try {
        await setDoc(doc(db, 'users', uid, 'habits', habitId), {
          ownerId: uid,
          name,
          reason,
          themeId,
          category,
          order: nextOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const created: Habit = {
          id: habitId,
          ownerId: uid,
          name,
          reason,
          themeId,
          category,
          order: nextOrder,
        };

        const emptySet = new Set<string>();
        completedRef.current = {
          ...completedRef.current,
          [habitId]: emptySet,
        };
        setCompletedByHabit((prev) => ({ ...prev, [habitId]: emptySet }));
        setHabits((prev) => [...prev, created]);
        showToast(`Hábito "${name}" criado.`);
        return created;
      } catch (error) {
        showToast('Não foi possível criar o hábito.', 'error');
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user, habits, showToast]
  );

  const updateHabit = useCallback(
    async (habitId: string, input: HabitFormInput): Promise<boolean> => {
      if (!user) return false;
      const uid = user.uid;
      const name = input.name.trim().slice(0, VALIDATION_LIMITS.HABIT_NAME_MAX);
      const reason = input.reason.trim().slice(0, VALIDATION_LIMITS.HABIT_REASON_MAX);
      const themeId = sanitizeThemeId(input.themeId);
      const category = (input.category.trim() || 'Hábito').slice(
        0,
        VALIDATION_LIMITS.HABIT_CATEGORY_MAX
      );

      if (name.length < VALIDATION_LIMITS.HABIT_NAME_MIN) return false;

      const path = `users/${uid}/habits/${habitId}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'habits', habitId), {
          name,
          reason,
          themeId,
          category,
          updatedAt: serverTimestamp(),
        });

        setHabits((prev) =>
          prev.map((h) =>
            h.id === habitId ? { ...h, name, reason, themeId, category } : h
          )
        );
        showToast('Alterações salvas.');
        return true;
      } catch (error) {
        showToast('Não foi possível atualizar o hábito.', 'error');
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, showToast]
  );

  const deleteHabit = useCallback(
    async (habitId: string): Promise<boolean> => {
      if (!user) return false;
      const uid = user.uid;
      const path = `users/${uid}/habits/${habitId}`;
      try {
        const logsSnap = await getDocs(
          query(
            collection(db, 'users', uid, 'habits', habitId, 'yearLogs'),
            where('ownerId', '==', uid),
            limit(20)
          )
        );

        const batch = writeBatch(db);
        logsSnap.docs.forEach((d) => batch.delete(d.ref));
        batch.delete(doc(db, 'users', uid, 'habits', habitId));
        await batch.commit();

        setHabits((prev) => prev.filter((h) => h.id !== habitId));
        const nextCompleted = { ...completedRef.current };
        delete nextCompleted[habitId];
        completedRef.current = nextCompleted;
        setCompletedByHabit(nextCompleted);

        existingYearDocsRef.current.forEach((key) => {
          if (key.startsWith(`${habitId}:`)) {
            existingYearDocsRef.current.delete(key);
          }
        });

        showToast('Hábito removido.');
        return true;
      } catch (error) {
        showToast('Não foi possível remover o hábito.', 'error');
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user, showToast]
  );

  const toggleHabitDate = useCallback(
    async (habitId: string, dateKey: string) => {
      if (!user) return;
      if (!DATE_KEY_REGEX.test(dateKey)) return;

      const uid = user.uid;
      const yearStr = dateKey.slice(0, 4);
      const yearNum = Number(yearStr);
      if (Number.isNaN(yearNum) || yearNum < 2000 || yearNum > 2100) return;

      // Apply immediate optimistic update (auto-save on every click)
      const prevSet = completedRef.current[habitId] ?? new Set<string>();
      const nextSet = new Set(prevSet);
      if (nextSet.has(dateKey)) {
        nextSet.delete(dateKey);
      } else {
        let countForYear = 0;
        nextSet.forEach((d) => {
          if (d.startsWith(`${yearStr}-`)) countForYear += 1;
        });
        if (countForYear < VALIDATION_LIMITS.MAX_DATES_PER_YEAR) {
          nextSet.add(dateKey);
        }
      }

      completedRef.current = {
        ...completedRef.current,
        [habitId]: nextSet,
      };
      setCompletedByHabit((prev) => ({
        ...prev,
        [habitId]: nextSet,
      }));

      const queueKey = `${habitId}:${yearStr}`;
      const snapshotDates = Array.from(nextSet)
        .filter((d) => d.startsWith(`${yearStr}-`) && DATE_KEY_REGEX.test(d))
        .sort()
        .slice(0, VALIDATION_LIMITS.MAX_DATES_PER_YEAR);

      const previousPromise = writeQueueRef.current.get(queueKey) ?? Promise.resolve();
      const nextPromise = previousPromise
        .catch(() => undefined)
        .then(async () => {
          const docPath = `users/${uid}/habits/${habitId}/yearLogs/${yearStr}`;
          const logRef = doc(db, 'users', uid, 'habits', habitId, 'yearLogs', yearStr);
          try {
            if (existingYearDocsRef.current.has(queueKey)) {
              await updateDoc(logRef, {
                completedDates: snapshotDates,
                updatedAt: serverTimestamp(),
              });
            } else {
              await setDoc(logRef, {
                ownerId: uid,
                habitId,
                year: yearNum,
                completedDates: snapshotDates,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
              existingYearDocsRef.current.add(queueKey);
            }
          } catch (error) {
            // Revert optimistic state on failure
            completedRef.current = {
              ...completedRef.current,
              [habitId]: prevSet,
            };
            setCompletedByHabit((prev) => ({
              ...prev,
              [habitId]: prevSet,
            }));
            showToast('Não foi possível salvar a marcação. Tente novamente.', 'error');
            handleFirestoreError(
              error,
              existingYearDocsRef.current.has(queueKey)
                ? OperationType.UPDATE
                : OperationType.CREATE,
              docPath
            );
          }
        });

      writeQueueRef.current.set(queueKey, nextPromise);
      await nextPromise;
    },
    [user, showToast]
  );

  const value = useMemo<HabitStoreContextValue>(
    () => ({
      user,
      authReady,
      loadingData,
      authBusy,
      authError,
      greetingName,
      habits,
      currentYear,
      selectedYear,
      loadingYear,
      completedByHabit,
      toast,
      signInWithGoogle,
      signOut,
      setSelectedYear,
      saveGreetingName,
      createHabit,
      updateHabit,
      deleteHabit,
      toggleHabitDate,
      dismissToast,
    }),
    [
      user,
      authReady,
      loadingData,
      authBusy,
      authError,
      greetingName,
      habits,
      currentYear,
      selectedYear,
      loadingYear,
      completedByHabit,
      toast,
      signInWithGoogle,
      signOut,
      setSelectedYear,
      saveGreetingName,
      createHabit,
      updateHabit,
      deleteHabit,
      toggleHabitDate,
      dismissToast,
    ]
  );

  return <HabitStoreContext.Provider value={value}>{children}</HabitStoreContext.Provider>;
}

export function useHabitStore() {
  const ctx = useContext(HabitStoreContext);
  if (!ctx) {
    throw new Error('useHabitStore must be used within HabitStoreProvider');
  }
  return ctx;
}
