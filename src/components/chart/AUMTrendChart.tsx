"use client"

import { useMemo, useState } from "react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { Card, CardHeader, CardTitle } from "@/components/ui/Card"
import { ErrorBoundary } from "@/components/ui/ErrorBoundary"
import { EmptyState } from "@/components/ui/EmptyState"
import { Skeleton } from "@/components/ui/LoadingSpinner"
import { formatCurrency, formatShortDate } from "@/lib/formatters"
import { FUNDS, FUND_COLOURS, ALL_FUNDS_SLUG } from "@/lib/constants"
import type { ChartDataPoint, Currency } from "@/types"
import type { TooltipProps } from "recharts"

type AUMTrendChartProps = {
  data: ChartDataPoint[]
  currency: Currency
  selectedFund: string
  loading?: boolean
}

export function AUMTrendChart(props: AUMTrendChartProps) {
  return (
    <ErrorBoundary label="AUM Trend Chart">
      <AUMTrendChartInner {...props} />
    </ErrorBoundary>
  )
}

function AUMTrendChartInner({
  data,
  currency,
  selectedFund,
  loading = false,
}: AUMTrendChartProps) {


  const [viewMode, setViewMode] = useState<"combined" | "individual">("combined")

  const activeSlugs = useMemo(() => {
    if (!data.length) return []
    const keys = Object.keys(data[0]).filter((k) => k !== "date" && k !== "total")
    return keys
  }, [data])

  const lines = useMemo(() => {
    if (selectedFund !== ALL_FUNDS_SLUG) {
     
      return [{ key: selectedFund, color: FUND_COLOURS[selectedFund] ?? "#6366f1" }]
    }
    if (viewMode === "combined") {
      return [{ key: "total", color: "#6366f1" }]
    }
    // Individual mode — one line per fund in the data
    return activeSlugs.map((slug) => ({
      key: slug,
      color: FUND_COLOURS[slug] ?? "#94a3b8",
    }))
  }, [selectedFund, viewMode, activeSlugs])

  
  const formatY = (value: number) =>
    formatCurrency(value, currency, { compact: true })

  
  const formatX = (dateStr: string) => {
    const d = new Date(dateStr)
    if (d.getDate() <= 7) {
      return new Intl.DateTimeFormat("en-GB", { month: "short" }).format(d)
    }
    return ""
  }

  const slugToProduct = useMemo(() => {
    const map: Record<string, string> = { total: "All Funds" }
    FUNDS.forEach((f) => { map[f.slug] = f.product })
    return map
  }, [])

  if (loading) return <ChartSkeleton />
  if (!data.length) {
    return (
      <Card>
        <EmptyState variant="no-results" title="No chart data" description="Adjust the date range or fund filter." />
      </Card>
    )
  }

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="px-5 pt-5 pb-3">
        <CardHeader>
          <CardTitle>AUM Trend</CardTitle>

          {/* View mode toggle — only shown when "all funds" is selected */}
          {selectedFund === ALL_FUNDS_SLUG && (
            <div
              role="group"
              aria-label="Chart view mode"
              className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 gap-0.5"
            >
              {(["combined", "individual"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  aria-pressed={viewMode === mode}
                  className={[
                    "px-2.5 py-1 text-xs font-medium rounded-md transition-all duration-150 capitalize focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
                    viewMode === mode
                      ? "bg-white text-indigo-700 shadow-sm border border-slate-200"
                      : "text-slate-500 hover:text-slate-700",
                  ].join(" ")}
                >
                  {mode}
                </button>
              ))}
            </div>
          )}
        </CardHeader>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <LineChart
          data={data}
          margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#f1f5f9"
            vertical={false}
          />
          <XAxis
            dataKey="date"
            tickFormatter={formatX}
            tick={{ fontSize: 11, fill: "#94a3b8", fontFamily: "DM Sans" }}
            axisLine={{ stroke: "#e2e8f0" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatY}
            tick={{ fontSize: 11, fill: "#94a3b8", fontFamily: "DM Sans" }}
            axisLine={false}
            tickLine={false}
            width={64}
          />
          <Tooltip content={<MultiTooltip currency={currency} slugToProduct={slugToProduct} />} />
          {lines.length > 1 && (
            <Legend
              formatter={(value) => (
                <span className="text-xs text-slate-600">
                  {slugToProduct[value] ?? value}
                </span>
              )}
            />
          )}
          {lines.map(({ key, color }) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              name={key}
              stroke={color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}


type MultiTooltipProps = TooltipProps<number, string> & {
  currency: Currency
  slugToProduct: Record<string, string>
}

function MultiTooltip({ active, payload, label, currency, slugToProduct }: MultiTooltipProps) {
  if (!active || !payload?.length) return null
  const sorted = [...payload].sort((a, b) => (b.value as number) - (a.value as number))
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-2.5 min-w-[180px]">
      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2 pb-2 border-b border-slate-100">
        {formatShortDate(label as string)}
      </p>
      <div className="space-y-1.5">
        {sorted.map((entry) => (
          <div key={entry.dataKey as string} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} aria-hidden="true" />
              <span className="text-[11px] text-slate-600 truncate">
                {slugToProduct[entry.dataKey as string] ?? entry.dataKey}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-slate-800 tabular-nums shrink-0">
              {formatCurrency(entry.value as number, currency, { compact: true })}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}



function ChartSkeleton() {
  return (
    <Card padding="none">
      <div className="px-5 pt-5 pb-3">
        <Skeleton className="h-4 w-24 mb-4" />
      </div>
      <div className="px-5 pb-5">
        <Skeleton className="h-[320px] w-full rounded-lg" />
      </div>
    </Card>
  )
}