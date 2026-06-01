"use client"

import { type ReactNode } from "react"
import { Skeleton } from "@/components/ui/LoadingSpinner"


type KPICardTrend = "up" | "down" | "neutral"

type KPICardProps = {
  label: string
  value: string               
  subValue?: string           
  trend?: KPICardTrend        
  trendLabel?: string         
  accentColor?: string        
  icon?: ReactNode            
  loading?: boolean
  className?: string
}

const trendConfig: Record<
  KPICardTrend,
  { arrow: string; textClass: string; bgClass: string }
> = {
  up:      { arrow: "↑", textClass: "text-emerald-600", bgClass: "bg-emerald-50" },
  down:    { arrow: "↓", textClass: "text-red-500",     bgClass: "bg-red-50"     },
  neutral: { arrow: "→", textClass: "text-slate-400",   bgClass: "bg-slate-50"   },
}

export function KPICard({
  label,
  value,
  subValue,
  trend,
  trendLabel,
  accentColor,
  icon,
  loading = false,
  className = "",
}: KPICardProps) {

  if (loading) {
    return <KPICardSkeleton />
  }

  return (
    <div
      className={[
        "relative bg-white rounded-xl border border-slate-200/80 p-5",
        "shadow-sm hover:shadow-md transition-shadow duration-200",
        "overflow-hidden",
        className,
      ].join(" ")}
    >

      {accentColor && (
        <div
          className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl"
          style={{ backgroundColor: accentColor }}
          aria-hidden="true"
        />
      )}

      <div className="flex items-start justify-between gap-2 mb-3">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-none">
          {label}
        </p>
        {icon && (
          <span className="text-lg leading-none select-none" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>


      <p
        className="text-2xl font-bold tabular-nums text-slate-900 leading-tight tracking-tight"
        aria-label={`${label}: ${value}`}
      >
        {value}
      </p>

      {/* Sub-value */}
      {subValue && (
        <p className="mt-1 text-xs tabular-nums text-slate-400 leading-none">
          {subValue}
        </p>
      )}

      {trend && trendLabel && (
        <div className="mt-3">
          <span
            className={[
              "inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full",
              trendConfig[trend].textClass,
              trendConfig[trend].bgClass,
            ].join(" ")}
          >
            <span aria-hidden="true">{trendConfig[trend].arrow}</span>
            {trendLabel}
          </span>
        </div>
      )}


      <div
        className="absolute bottom-0 right-0 w-16 h-16 rounded-tl-full opacity-[0.04]"
        style={{ backgroundColor: accentColor ?? "#6366f1" }}
        aria-hidden="true"
      />
    </div>
  )
}

function KPICardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
      <Skeleton className="h-3 w-24 mb-3" />
      <Skeleton className="h-8 w-36 mb-2" />
      <Skeleton className="h-3 w-20" />
    </div>
  )
}