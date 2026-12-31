import { useState } from 'react';
import { HOME_PAGE_GRADIENT } from '../data/themes';
import { useHabitStore } from '../context/HabitStoreContext';

const ORB_IMAGE_SRC = '/src/assets/images/track_you_orb_1798685157734.jpg';

export function AuthGate() {
  const { signInWithGoogle, authBusy, authError } = useHabitStore();
  const [orbFailed, setOrbFailed] = useState(false);

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center px-6 py-12"
      style={{ backgroundImage: HOME_PAGE_GRADIENT }}
    >
      <div className="w-full max-w-sm rounded-3xl bg-white/95 backdrop-blur-md px-8 py-11 sm:px-10 sm:py-12 shadow-[0_18px_50px_rgba(28,25,23,0.07)] flex flex-col items-center text-center">
        {/* Ethereal gradient orb */}
        <div className="mb-6 flex items-center justify-center">
          {!orbFailed ? (
            <img
              src={ORB_IMAGE_SRC}
              alt="Esfera gradiente Track You"
              referrerPolicy="no-referrer"
              onError={() => setOrbFailed(true)}
              className="h-32 w-32 sm:h-36 sm:w-36 object-contain mix-blend-multiply select-none"
            />
          ) : (
            <div
              aria-hidden="true"
              className="h-24 w-24 rounded-full shadow-[0_0_32px_rgba(167,139,250,0.45)]"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 28% 28%, #ffbe98 0%, #93c5fd 52%, #e879f9 100%)',
              }}
            />
          )}
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-stone-900 [text-wrap:balance]">
          Track You
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-stone-600">
          Construa hábitos. Atinja metas.
        </p>

        {authError && (
          <p className="mt-5 text-xs text-rose-700" role="alert">
            {authError}
          </p>
        )}

        <button
          type="button"
          onClick={signInWithGoogle}
          disabled={authBusy}
          className="mt-8 w-full min-h-[48px] flex items-center justify-center gap-3 rounded-2xl bg-stone-900 px-6 py-3 text-sm font-medium text-white shadow-sm transition-all duration-150 hover:bg-stone-800 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
        >
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#FFFFFF"
              d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.47-1.69 4.3-5.27 4.3-3.17 0-5.76-2.62-5.76-5.85s2.59-5.85 5.76-5.85c1.81 0 3.02.77 3.71 1.44l2.53-2.44C16.79 4.1 14.69 3.2 12.17 3.2 7.22 3.2 3.2 7.22 3.2 12.17s4.02 8.97 8.97 8.97c5.18 0 8.61-3.64 8.61-8.77 0-.59-.06-1.04-.14-1.27z"
            />
          </svg>
          <span className="whitespace-nowrap">
            {authBusy ? 'Conectando...' : 'Entrar com Google'}
          </span>
        </button>
      </div>
    </div>
  );
}
