import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

/**
 * ErrorBoundary — last line of defence for demo day.
 *
 * If any screen throws during render, React unmounts the ENTIRE tree and the
 * audience sees a white screen. This boundary catches the error instead and
 * shows a branded recovery card with a one-tap reload, so a single bad render
 * can never end the presentation.
 */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): State {
    return { hasError: true, message: error instanceof Error ? error.message : String(error) };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error('[SAMANVAYA] UI error caught by boundary:', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="w-full h-screen bg-[#0F172A] flex flex-col items-center justify-center px-6 text-center select-none">
        <div className="text-5xl mb-4">🐘</div>
        <h1 className="text-white text-lg font-extrabold mb-1">Something went off-trail</h1>
        <p className="text-slate-400 text-xs font-semibold max-w-xs mb-5">
          A screen hit an unexpected error. Your data and alerts are safe — reload to continue.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl px-6 py-2.5 font-bold text-sm transition-all active:scale-95"
        >
          Reload SAMANVAYA
        </button>
        <p className="text-slate-600 text-[10px] font-mono mt-6 max-w-sm truncate">{this.state.message}</p>
      </div>
    );
  }
}
