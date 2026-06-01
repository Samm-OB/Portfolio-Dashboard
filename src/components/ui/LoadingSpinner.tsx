
type SpinnerSize = "sm" | "md" | "lg"
type SpinnerMode = "inline" | "overlay"

type LoadingSpinnerProps = {
  size?: SpinnerSize
  mode?: SpinnerMode
  label?: string   
  className?: string
}

const sizeClasses: Record<SpinnerSize, string> = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-10 w-10 border-[3px]",
}

const labelSizeClasses: Record<SpinnerSize, string> = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
}

export function LoadingSpinner({
  size = "md",
  mode = "inline",
  label = "Loading…",
  className = "",
}: LoadingSpinnerProps) {
  const spinner = (
    <div
      role="status"
      aria-label={label}
      className={["flex flex-col items-center justify-center gap-3", className].join(" ")}
    >
      <div
        className={[
          "rounded-full border-slate-200 border-t-indigo-500 animate-spin",
          sizeClasses[size],
        ].join(" ")}
      />
      {label && (
        <p className={["text-slate-400 font-medium", labelSizeClasses[size]].join(" ")}>
          {label}
        </p>
      )}
      <span className="sr-only">{label}</span>
    </div>
  )

  if (mode === "overlay") {
    return (
      <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 backdrop-blur-sm rounded-xl">
        {spinner}
      </div>
    )
  }

  return spinner
}
export function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 rounded-full border-[3px] border-slate-200 border-t-indigo-500 animate-spin" />
        <div className="text-center">
          <p className="text-sm font-semibold text-slate-700">Loading portfolio data</p>
          <p className="text-xs text-slate-400 mt-1">Fetching and processing records…</p>
        </div>
      </div>
    </div>
  )
}
type SkeletonProps = {
  className?: string
  lines?: number      // renders N stacked skeleton lines
}

export function Skeleton({ className = "", lines }: SkeletonProps) {
  if (lines && lines > 1) {
    return (
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={[
              "h-4 bg-slate-200 rounded animate-pulse",
          
              i === lines - 1 ? "w-3/4" : "w-full",
              className,
            ].join(" ")}
          />
        ))}
      </div>
    )
  }

  return (
    <div
      className={["bg-slate-200 rounded animate-pulse", className].join(" ")}
    />
  )
}