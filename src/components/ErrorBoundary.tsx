import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portfolio error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mdl-error-page" role="alert">
          <span className="mdl-admin-badge">SOMETHING WENT WRONG</span>
          <h1 className="mdl-error-code">OOPS</h1>
          <p className="mdl-error-desc">
            An unexpected rendering error occurred. Reload the page to restore
            the experience.
          </p>
          <button
            type="button"
            className="mdl-admin-btn-primary"
            onClick={() => window.location.reload()}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
