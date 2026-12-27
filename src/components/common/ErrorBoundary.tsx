import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ShieldAlert, RefreshCw, ArrowLeft, AlertCircle } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  onGoBack?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onGoBack) {
      this.props.onGoBack();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 m-4 max-w-2xl mx-auto shadow-2xl space-y-4 font-sans text-left">
          <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
            <div className="w-10 h-10 rounded-xl bg-red-950 border border-red-800 flex items-center justify-center text-red-400 font-bold shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-red-400 font-bold uppercase tracking-wider">
                Module Runtime Exception Caught
              </span>
              <h2 className="text-lg font-black text-white">
                {this.props.fallbackTitle || 'SCREEN RENDER ERROR'}
              </h2>
            </div>
          </div>

          <div className="bg-red-950/60 border border-red-900/80 p-4 rounded-xl space-y-2 text-xs font-mono text-red-200">
            <div className="flex items-center space-x-2 font-bold text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{this.state.error?.name || 'Error'}: {this.state.error?.message || 'An unexpected error occurred.'}</span>
            </div>
            {this.state.errorInfo?.componentStack && (
              <details className="pt-2 text-[10px] text-slate-400 font-mono overflow-x-auto">
                <summary className="cursor-pointer font-bold text-amber-300 hover:underline">
                  View Technical Callstack Details
                </summary>

[diff_block_start]
                <pre className="mt-2 p-2 bg-slate-950 rounded border border-slate-800 text-red-300 font-mono text-[9px] whitespace-pre-wrap">
                  {this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}
          </div>

          <p className="text-xs text-slate-300">
            BHUMI-SETU Error Boundary intercepted this crash to prevent system-wide instability. Click below to return to the National Overview or reload the workspace.
          </p>

          <div className="flex justify-end items-center space-x-3 pt-3 border-t border-slate-800">
            <button
              onClick={this.handleReset}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Dashboard</span>
            </button>

            <button
              onClick={this.handleReload}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Workspace</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
