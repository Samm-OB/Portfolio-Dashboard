"use client"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts"
import { Card, CardHeader, CardTitle } from "@/components/ui/Card"
import { ErrorBoundary } from "@/components/ui/ErrorBoundary"
import { EmptyState } from "@/components/ui/EmptyState"
import { Skeleton } from "@/components/ui/LoadingSpinner"
import { formatCurrency, formatShortDate } from "@/lib/formatters"
import { FUND_COLOURS } from "@/lib/constants"
import type { ChartDataPoint, Currency } from "@/types"
import type { TooltipProps } from "recharts"


type FundTrendChartProps = {
  data: ChartDataPoint[]
  currency: Currency
  slug: string
  fundName: string
  loading?: boolean
}

export function FundTrendChart(props: FundTrendChartProps) {
  return (
    <ErrorBoundary label="Fund Trend Chart">
      <FundTrendChartInner {...props} />
    </ErrorBoundary>
  )
}

function FundTrendChartInner({
  data,
  currency,
  slug,
  fundName,
  loading = false,
}: FundTrendChartProps) {
  const accentColor = FUND_COLOURS[slug] ?? "#6366f1"


  const formatY = (v: number) =>
    formatCurrency(v, currency, { compact: true })

  const formatX = (dateStr: string) => {
    const d = new Date(dateStr)
    if (d.getDate() <= 7) {
      return new Intl.DateTimeFormat("en-GB", { month: "short" }).format(d)
    }
    return ""
  }

  const baselineAum = data.length > 0 ? (data[0][slug] as number | undefined) : undefined

  if (loading) return <FundChartSkeleton />

  if (!data.length) {
    return (
      <Card>
        <EmptyState
          variant="no-results"
          title="No chart data available"
          description="Try widening the date range in the filter bar."
        />
      </Card>
    )
  }

  return (
    <Card padding="none" className="overflow-hidden">

      <div className="px-5 pt-5 pb-2">
        <CardHeader>
          <CardTitle>{fundName} — AUM Trend</CardTitle>
          <span className="text-xs text-slate-400 tabular-nums">
            {data.length} data point{data.length !== 1 ? "s" : ""}
          </span>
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
            width={68}
          />

          {baselineAum !== undefined && (
            <ReferenceLine
              y={baselineAum}
              stroke={accentColor}
              strokeDasharray="4 4"
              strokeOpacity={0.3}
              strokeWidth={1}
            />
          )}

          <Tooltip
            content={<SingleTooltip currency={currency} accentColor={accentColor} fundName={fundName} />}
          />

          <Line
            type="monotone"
            dataKey={slug}
            stroke={accentColor}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, strokeWidth: 0, fill: accentColor }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}

type SingleTooltipProps = TooltipProps<number, string> & {
  currency: Currency
  accentColor: string
  fundName: string
}

function SingleTooltip({ active, payload, label, currency, accentColor, fundName }: SingleTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-2.5 min-w-[140px]">
      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
        {formatShortDate(label as string)}
      </p>
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: accentColor }} aria-hidden="true" />
        <div>
          <p className="text-[10px] text-slate-400 leading-none mb-0.5">{fundName}</p>
          <p className="text-sm font-bold text-slate-800 tabular-nums leading-none">
            {formatCurrency(payload[0]?.value as number, currency, { compact: true })}
          </p>
        </div>
      </div>
    </div>
  )
}


function FundChartSkeleton() {
  return (
    <Card padding="none">
      <div className="px-5 pt-5 pb-2">
        <Skeleton className="h-4 w-40 mb-4" />
      </div>
      <div className="px-5 pb-5">
        <Skeleton className="h-[320px] w-full rounded-lg" />
      </div>
    </Card>
  )
}