import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Application error caught by boundary:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#E8F0F7] text-[#0F1E2E]">
          <div className="max-w-md w-full frost-surface-light rounded-2xl p-6 text-center space-y-4">
            <h1 className="font-display text-3xl text-[#0F1E2E]">Something Went Wrong</h1>
            <p className="text-sm text-[#354C63] leading-relaxed">
              We hit an unexpected issue while loading your envelope details. Please refresh the page and try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-spring px-5 py-2.5 text-xs font-semibold bg-[#6E2236] hover:bg-[#591A2B] text-white rounded-xl cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
