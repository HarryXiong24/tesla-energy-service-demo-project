import { Component, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught an error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center py-12">
          <h1 className="mb-2 text-2xl font-semibold">Something went wrong</h1>
          <p className="text-muted-foreground mb-4">An unexpected error occurred.</p>
          <Button onClick={() => window.location.reload()}>Refresh Page</Button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
