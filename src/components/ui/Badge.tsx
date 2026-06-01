// import { type ReactNode } from "react"

// // ─────────────────────────────────────────────────────────────────────────────
// // BADGE
// //
// // Small inline label chip. Used for:
// //   - Fund name labels in the table
// //   - Gain (green) / Loss (red) indicators on KPI cards
// //   - Currency indicator (USD / NGN)
// //   - Status labels (loading, error, etc.)
// // ─────────────────────────────────────────────────────────────────────────────

// type BadgeVariant =
//   | "default"   // slate — neutral label
//   | "gain"      // emerald — positive G/L
//   | "loss"      // red — negative G/L
//   | "neutral"   // gray — zero or N/A
//   | "info"      // blue — informational
//   | "currency"  // indigo — currency toggle badge
//   | "fund"      // violet — fund name chip

// type BadgeSize = "sm" | "md"

// type BadgeProps = {
//   children: ReactNode
//   variant?: BadgeVariant
//   size?: BadgeSize
//   className?: string
// }

// const variantClasses: Record<BadgeVariant, string> = {
//   default:  "bg-slate-100 text-slate-600 border border-slate-200",
//   gain:     "bg-emerald-50 text-emerald-700 border border-emerald-200",
//   loss:     "bg-red-50 text-red-600 border border-red-200",
//   neutral:  "bg-gray-50 text-gray-500 border border-gray-200",
//   info:     "bg-blue-50 text-blue-700 border border-blue-200",
//   currency: "bg-indigo-50 text-indigo-700 border border-indigo-200",
//   fund:     "bg-violet-50 text-violet-700 border border-violet-200",
// }

// const sizeClasses: Record<BadgeSize, string> = {
//   sm: "text-xs px-2 py-0.5 rounded-md",
//   md: "text-xs font-medium px-2.5 py-1 rounded-lg",
// }

// export function Badge({
//   children,
//   variant = "default",
//   size = "md",
//   className = "",
// }: BadgeProps) {
//   return (
//     <span
//       className={[
//         "inline-flex items-center gap-1 font-medium whitespace-nowrap",
//         variantClasses[variant],
//         sizeClasses[size],
//         className,
//       ]
//         .filter(Boolean)
//         .join(" ")}
//     >
//       {children}
//     </span>
//   )
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // GAIN/LOSS BADGE  — convenience wrapper
// // Automatically picks the right variant based on the numeric value
// // ─────────────────────────────────────────────────────────────────────────────

// type GlBadgeProps = {
//   value: number
//   label: string
//   size?: BadgeSize
// }

// export function GainLossBadge({ value, label, size = "md" }: GlBadgeProps) {
//   const variant: BadgeVariant =
//     value > 0 ? "gain" : value < 0 ? "loss" : "neutral"

//   const dot = value > 0 ? "▲" : value < 0 ? "▼" : "●"

//   return (
//     <Badge variant={variant} size={size}>
//       <span className="opacity-70">{dot}</span>
//       {label}
//     </Badge>
//   )
// }