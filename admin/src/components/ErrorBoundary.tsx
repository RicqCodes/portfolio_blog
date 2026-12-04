import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import Button from './Common/Button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          className="flex min-h-screen items-center justify-center p-4"
          role="alert"
          aria-live="assertive"
        >
          <div className="ws-panel w-full max-w-md p-6 text-center sm:p-8">
            <div className="mb-4 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-port/10">
                <AlertTriangle className="h-8 w-8 text-port" aria-hidden="true" />
              </div>
            </div>

            <h1 className="ws-h1 mb-2 text-2xl sm:text-2xl">
              Something went wrong
            </h1>

            <p className="mb-6 text-paper/70">The page hit an error. Try again, or reload.</p>

            {this.state.error && import.meta.env.DEV && (
              <div className="mb-6 rounded-lg bg-port/10 p-4 text-left">
                <p className="break-all font-mono text-sm text-port">
                  {this.state.error.message}
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <Button
                onClick={this.handleReset}
                className="w-full sm:w-auto"
                aria-label="Try again"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Try again</span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => window.location.href = '/'}
                className="w-full sm:w-auto"
                aria-label="Go to home page"
              >
                Go home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
