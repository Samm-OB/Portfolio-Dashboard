import { type ReactNode, type HTMLAttributes } from "react"

// ─────────────────────────────────────────────────────────────────────────────
// CARD
//
// A flexible surface container used throughout the dashboard.
// Three visual variants:
//   default  — subtle border, light background (most components)
//   elevated — soft shadow, used for KPI cards
//   ghost    — no border/shadow, transparent bg (nested sections)
//
// All HTML div props are forwarded so callers can add className, onClick, etc.
// ─────────────────────────────────────────────────────────────────────────────

type CardVariant = "default" | "elevated" | "ghost"

type CardProps = HTMLAttributes<HTMLDivElement> & {
  variant?: CardVariant
  children: ReactNode
  padding?: "none" | "sm" | "md" | "lg"
}

const variantClasses: Record<CardVariant, string> = {
  default:
    "bg-white border border-slate-200/80 rounded-xl",
  elevated:
    "bg-white border border-slate-200/60 rounded-xl shadow-sm shadow-slate-200/80",
  ghost:
    "bg-transparent rounded-xl",
}

const paddingClasses = {
  none: "",
  sm: "p-3",
  md: "p-5",
  lg: "p-6",
}

export function Card({
  variant = "default",
  padding = "md",
  children,
  className = "",
  ...props
}: CardProps) {
  return (
    <div
      className={[
        variantClasses[variant],
        paddingClasses[padding],
        "transition-shadow duration-200",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// CARD SUB-COMPONENTS
// Composable header / body / footer slots for structured card content
// ─────────────────────────────────────────────────────────────────────────────

type CardSectionProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
}

export function CardHeader({ children, className = "", ...props }: CardSectionProps) {
  return (
    <div
      className={["flex items-center justify-between mb-4", className].join(" ")}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardTitle({ children, className = "", ...props }: CardSectionProps) {
  return (
    <h2
      className={["text-sm font-semibold text-slate-500 tracking-wide uppercase", className].join(" ")}
      {...props}
    >
      {children}
    </h2>
  )
}

export function CardBody({ children, className = "", ...props }: CardSectionProps) {
  return (
    <div className={className} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ children, className = "", ...props }: CardSectionProps) {
  return (
    <div
      className={[
        "mt-4 pt-4 border-t border-slate-100 flex items-center justify-between",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </div>
  )
}

