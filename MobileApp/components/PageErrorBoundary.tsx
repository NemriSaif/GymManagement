import React, { Component, ReactNode } from 'react';

interface PageErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface PageErrorBoundaryState {
  hasError: boolean;
}

class PageErrorBoundary extends Component<PageErrorBoundaryProps, PageErrorBoundaryState> {
  constructor(props: PageErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): Partial<PageErrorBoundaryState> {
    // Suppress Metro-related errors
    if (error.message && (
      error.message.includes('<anonymous>') ||
      error.message.includes('ENOENT') ||
      error.message.includes('symbolicate')
    )) {
      console.warn('Page error suppressed:', error.message);
      return { hasError: false };
    }
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Suppress Metro-related errors
    if (error.message && (
      error.message.includes('<anonymous>') ||
      error.message.includes('ENOENT') ||
      error.message.includes('symbolicate')
    )) {
      console.warn('Page error caught and suppressed');
      this.setState({ hasError: false });
      return;
    }

    console.error('Page error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError && this.props.fallback) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

export default PageErrorBoundary;