import React from 'react';
import { HOME_PAGE_GRADIENT } from '../data/themes';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Ocorreu um erro inesperado.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen w-full flex items-center justify-center p-6"
          style={{ backgroundImage: HOME_PAGE_GRADIENT }}
        >
          <div className="max-w-md w-full rounded-3xl bg-white/85 backdrop-blur-md p-8 shadow-[0_12px_40px_rgba(28,25,23,0.08)]">
            <h1 className="font-display text-2xl font-medium text-stone-900">
              Algo interrompeu a sincronização
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Não foi possível concluir a última ação agora. Recarregue a página para continuar de
              onde parou.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 w-full min-h-[44px] rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition-transform hover:bg-stone-800 active:scale-[0.98]"
            >
              Recarregar aplicativo
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
