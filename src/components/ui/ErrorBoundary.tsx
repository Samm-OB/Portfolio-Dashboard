

"use client"

import { Component, type ReactNode, type ErrorInfo } from "react"



type ErrorBoundaryProps = {
  children: ReactNode
  label?: string      
  fallback?: ReactNode 
  onError?: (error: Error, info: ErrorInfo) => void
}

type ErrorBoundaryState = {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    const { label = "Unknown widget", onError } = this.props

    console.error(
      `[ErrorBoundary] "${label}" threw an uncaught error:`,
      error,
      info.componentStack
    )

    onError?.(error, info)
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: null })
  }

  render(): ReactNode {
    const { hasError, error } = this.state
    const { children, label = "This widget", fallback } = this.props

    if (!hasError) return children
    if (fallback) return fallback


    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center gap-3 p-8 text-center rounded-xl border border-red-200 bg-red-50"
      >
        <span className="text-3xl select-none" aria-hidden="true">
          💥
        </span>

        <div className="max-w-sm">
          <p className="text-sm font-semibold text-red-700">
            {label} failed to render
          </p>
          <p className="mt-1 text-xs text-red-500 leading-relaxed">
            An unexpected error occurred in this widget. The rest of the
            dashboard is unaffected.
          </p>
    
          {process.env.NODE_ENV === "development" && error && (
            <pre className="mt-3 text-left text-xs bg-red-100 text-red-800 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap break-words">
              {error.message}
            </pre>
          )}
        </div>

        <button
          onClick={this.handleReset}
          className="mt-1 text-xs font-medium text-red-600 underline underline-offset-2 hover:text-red-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 rounded"
        >
          Try again
        </button>
      </div>
    )
  }
}

type PageErrorBoundaryState = {
  hasError: boolean
  error: Error | null
}
type PageErrorBoundaryProps = {
  children: ReactNode
}
export class PageErrorBoundary extends Component<
  PageErrorBoundaryProps,
  PageErrorBoundaryState
> {
  constructor(props: PageErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): PageErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("[PageErrorBoundary] Page-level error:", error, info.componentStack)
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: null })
  }

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
        <div className="max-w-md w-full text-center">
          <p className="text-5xl mb-6 select-none" aria-hidden="true">
            🚨
          </p>
          <h1 className="text-xl font-bold text-slate-800 mb-2">
            Dashboard unavailable
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed mb-6">
            An unexpected error prevented the dashboard from loading. Try
            refreshing the page, or check the browser console for details.
          </p>

          {process.env.NODE_ENV === "development" && this.state.error && (
            <pre className="text-left text-xs bg-slate-900 text-red-400 rounded-xl p-4 mb-6 overflow-x-auto whitespace-pre-wrap break-words">
              {this.state.error.message}
            </pre>
          )}

          <button
            onClick={this.handleReset}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }
}