'use client';

import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { cn } from '@/utils/cn';

interface Props {
  children: ReactNode;
  /** Label shown in "X failed to load" */
  label?: string;
  /** Compact single-line style (for inline chart slots) */
  compact?: boolean;
  className?: string;
}

interface State { hasError: boolean; message: string }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(err: unknown): State {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return { hasError: true, message };
  }

  retry = () => this.setState({ hasError: false, message: '' });

  render() {
    if (!this.state.hasError) return this.props.children;

    const { label = 'This section', compact = false, className } = this.props;

    if (compact) {
      return (
        <div className={cn(
          'flex items-center gap-2 px-4 py-3 rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/20 text-[12px] text-red-700 dark:text-red-400',
          className,
        )}>
          <AlertTriangle size={14} className="shrink-0" aria-hidden="true" />
          <span className="flex-1">{label} failed to load.</span>
          <button
            onClick={this.retry}
            className="flex items-center gap-1 font-medium hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-500 rounded"
          >
            <RefreshCw size={11} aria-hidden="true" /> Retry
          </button>
        </div>
      );
    }

    return (
      <div className={cn(
        'flex flex-col items-center justify-center py-12 px-6 text-center rounded-xl border border-red-200 dark:border-red-900/40 bg-red-50/50 dark:bg-red-950/10',
        className,
      )} role="alert">
        <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/40 flex items-center justify-center mb-4">
          <AlertTriangle size={22} className="text-red-500 dark:text-red-400" aria-hidden="true" />
        </div>
        <h3 className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
          {label} failed to load
        </h3>
        <p className="text-[12px] text-zinc-500 dark:text-zinc-400 max-w-[280px] mb-4 leading-relaxed">
          Something went wrong rendering this section.{' '}
          {this.state.message && (
            <span className="font-mono text-[11px] text-red-500 dark:text-red-400 block mt-1 truncate max-w-full">{this.state.message}</span>
          )}
        </p>
        <button
          onClick={this.retry}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-[12px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <RefreshCw size={12} aria-hidden="true" />
          Try again
        </button>
      </div>
    );
  }
}
