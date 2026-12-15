import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

const buttonClass =
  'inline-block cursor-pointer rounded-sm border border-gold-600 bg-gradient-to-b from-gold-400 to-gold-500 px-5 py-2.5 ' +
  'font-display text-sm uppercase tracking-wider text-ink-900 transition-all ' +
  'shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_2px_8px_rgba(0,0,0,0.35)] hover:from-gold-300 hover:to-gold-400'

/** Top-level error boundary. Catches render errors anywhere in the tree and shows a parchment-styled
 *  fallback instead of a blank screen. Uses plain markup (no app components) so it cannot itself
 *  depend on whatever just broke. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Squire] Uncaught render error:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-parchment-100 px-6 py-16 text-center text-ink-700">
        <p className="font-mono text-xs uppercase tracking-[0.42em] text-gold-700">Critical hit</p>
        <h1 className="mt-3 font-display text-4xl text-ink-900 sm:text-5xl">Something went wrong.</h1>
        <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-ink-500">
          Squire hit an error it could not recover from. Reloading usually fixes it; your saved data is safe.
        </p>
        {this.state.error.message && (
          <pre className="mx-auto mt-6 max-w-xl overflow-x-auto rounded-lg border border-parchment-400 bg-parchment-50 px-4 py-3 text-left font-mono text-xs text-ink-500">
            {this.state.error.message}
          </pre>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button type="button" onClick={() => window.location.reload()} className={buttonClass}>
            Reload
          </button>
          <a
            href="/dashboard"
            className="font-display text-sm uppercase tracking-wider text-ink-500 underline-offset-4 hover:text-gold-700 hover:underline"
          >
            Back to dashboard
          </a>
        </div>
      </div>
    )
  }
}
