"use client"

import type { TooltipProps } from "recharts"
import { formatCurrency, formatShortDate } from "@/lib/formatters"
import { FUNDS } from "@/lib/constants"
import type { Currency } from "@/types"

const SLUG_TO_PRODUCT: Record<string, string> = {
  total: "All Funds",
}
FUNDS.forEach((f) => {
  SLUG_TO_PRODUCT[f.slug] = f.product
})



type MultiTooltipProps = TooltipProps<number, string> & {
  currency: Currency
}

export function MultiChartTooltip({
  active,
  payload,
  label,
  currency,
}: MultiTooltipProps) {
  if (!active || !payload?.length) return null


  const sorted = [...payload].sort(
    (a, b) => (b.value as number) - (a.value as number)
  )

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-2.5 min-w-[180px] max-w-[240px]">
      {/* Date header */}
      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2 pb-2 border-b border-slate-100">
        {formatShortDate(label as string)}
      </p>

      {/* One row per fund */}
      <div className="space-y-1.5">
        {sorted.map((entry) => {
          const dataKey = entry.dataKey as string
          const fundName = SLUG_TO_PRODUCT[dataKey] ?? dataKey
          const value = entry.value as number

          return (
            <div
              key={dataKey}
              className="flex items-center justify-between gap-3"
            >
              {/* Fund label + dot */}
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color }}
                  aria-hidden="true"
                />
                <span className="text-[11px] text-slate-600 truncate">
                  {fundName}
                </span>
              </div>

              {/* Value */}
              <span className="text-[11px] font-semibold text-slate-800 tabular-nums shrink-0">
                {formatCurrency(value, currency, { compact: true })}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}


type SingleTooltipProps = TooltipProps<number, string> & {
  currency: Currency
  accentColor?: string
  fundName?: string
}

export function SingleChartTooltip({
  active,
  payload,
  label,
  currency,
  accentColor = "#6366f1",
  fundName,
}: SingleTooltipProps) {
  if (!active || !payload?.length) return null

  const value = payload[0]?.value as number

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-2.5 min-w-[140px]">
      {/* Date header */}
      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
        {formatShortDate(label as string)}
      </p>

      <div className="flex items-center gap-2">
        <span
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: accentColor }}
          aria-hidden="true"
        />
        <div>
          {fundName && (
            <p className="text-[10px] text-slate-400 leading-none mb-0.5">
              {fundName}
            </p>
          )}
          <p className="text-sm font-bold text-slate-800 tabular-nums leading-none">
            {formatCurrency(value, currency, { compact: true })}
          </p>
        </div>
      </div>
    </div>
  )
}