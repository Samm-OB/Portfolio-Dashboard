import { type ReactNode } from "react"

type EmptyStateVariant = "no-data" | "no-results" | "error"

type EmptyStateProps = {
  variant?: EmptyStateVariant
  title?: string
  description?: string
  action?: ReactNode
  className?: string
}
const defaults: Record<
  EmptyStateVariant,
  { icon: string; title: string; description: string }
> = {
  "no-data": {
    icon: "📭",
    title: "No data available",
    description:
      "The portfolio dataset appears to be empty. Check that portfolio_dataset.json is present in the public directory.",
  },
  "no-results": {
    icon: "🔍",
    title: "No records match",
    description:
      "Try adjusting the date range or selecting a different fund.",
  },
  error: {
    icon: "⚠️",
    title: "Something went wrong",
    description:
      "The portfolio data could not be loaded. Check the console for details.",
  },
}

export function EmptyState({
  variant = "no-results",
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  const d = defaults[variant]

  return (
    <div
      role="status"
      className={[
        "flex flex-col items-center justify-center gap-3 py-16 px-6 text-center",
        className,
      ].join(" ")}
    >

      <span
        className="text-4xl select-none"
        aria-hidden="true"
      >
        {d.icon}
      </span>

      <div className="max-w-sm">
        <p className="text-sm font-semibold text-slate-700">
          {title ?? d.title}
        </p>
        <p className="mt-1 text-xs text-slate-400 leading-relaxed">
          {description ?? d.description}
        </p>
      </div>

      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
type InlineEmptyProps = {
  message?: string
  className?: string
}

export function InlineEmpty({
  message = "No data",
  className = "",
}: InlineEmptyProps) {
  return (
    <span
      className={["text-xs text-slate-400 italic", className].join(" ")}
      aria-label={message}
    >
      {message}
    </span>
  )
}