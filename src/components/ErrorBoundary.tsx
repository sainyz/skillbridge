import React from "react";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: any) {
    // Keep behavior minimal: log and continue.
    if ((globalThis as any).console && (globalThis as any).console.error) {
      console.error("ErrorBoundary caught:", error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
      return this.props.fallback ?? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <h3 className="text-lg font-semibold">Terjadi kesalahan pada bagian ini</h3>
          <p className="text-sm text-muted-foreground mt-2">Coba muat ulang atau hubungi admin jika masalah berlanjut.</p>
          {isLocal && this.state.error && (
            <details className="mt-4 text-left max-w-full overflow-auto text-xs text-muted-foreground" style={{whiteSpace: 'pre-wrap'}}>
              <summary className="cursor-pointer">Tampilkan detail error</summary>
              <div className="mt-2">{this.state.error?.message}</div>
              <pre className="mt-2 text-xs">{this.state.error?.stack}</pre>
            </details>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
