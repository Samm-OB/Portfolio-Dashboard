"use client"

import { useMemo } from "react"
import { useParams, notFound } from "next/navigation"
import Link from "next/link"
import { FundTrendChart } from "@/components/fund-detail/FundTrendChart"
import { KPICard } from "@/components/kpi/KPICard"
import { DataTable } from "@/components/table/DataTable"
import { GlobalFilterBar } from "@/components/filters/GlobalFilterBar"
import { PageLoader } from "@/components/ui/LoadingSpinner"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorBoundary } from "@/components/ui/ErrorBoundary"
import { useRawData } from "@/hooks/useRawData"
import { useFilters } from "@/context/FilterContext"
import {
  filterByDateRange,
  filterByFund,
  computeFundSummary,
  buildChartSeries,
} from "@/lib/aggregations"
import {
  formatCurrency,
  formatGainLoss,
  formatDate,
  formatNAV,
  formatNumber,
} from "@/lib/formatters"
import { FUNDS, FUND_COLOURS } from "@/lib/constants"
import type { FundRecord, FundSummary, Currency } from "@/types"


export default function FundDetailPage() {
  const params   = useParams()
  const slug     = params?.slug as string

  
  const fundMeta = FUNDS.find((f) => f.slug === slug)
  if (!fundMeta) notFound()

  const { records: rawRecords, isLoading, error } = useRawData()
  const { filters } = useFilters()
  const { currency, dateRange } = filters

  const fundRecords: FundRecord[] = useMemo(
    () =>
      filterByFund(
        filterByDateRange(rawRecords, dateRange.from, dateRange.to),
        slug
      ),
    [rawRecords, dateRange.from, dateRange.to, slug]
  )

  const summary = useMemo(() => computeFundSummary(fundRecords), [fundRecords])

  const chartSeries = useMemo(
    () => buildChartSeries(fundRecords, currency, slug),
    [fundRecords, currency, slug]
  )

  
  if (isLoading) return <PageLoader />

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <EmptyState
          variant="error"
          description={error}
          action={
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Retry
            </button>
          }
        />
      </div>
    )
  }

  if (!summary) {
    return (
      <div className="space-y-6">
        <Breadcrumb fundName={fundMeta.product} />
        <EmptyState
          variant="no-results"
          title="No data for this fund in the selected range"
          description="Try widening the date range in the filter bar."
          action={
            <Link
              href="/"
              className="text-xs font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-800"
            >
              ← Back to overview
            </Link>
          }
        />
      </div>
    )
  }
  return (
    <div className="space-y-6 animate-fade-in">

      {/* Breadcrumb */}
      <Breadcrumb fundName={fundMeta.product} />

      {/* Fund header */}
      <FundHeader
        product={fundMeta.product}
        slug={slug}
        nav={summary.latestNav}
        units={summary.latestUnits}
        firstDate={summary.firstDate}
        lastDate={summary.lastDate}
        recordCount={summary.recordCount}
      />

      {/* Filter bar — date + currency apply here; fund is locked to slug */}
      <GlobalFilterBar />

      {/* KPI cards */}
      <ErrorBoundary label="Fund KPI Cards">
        <FundKPICards summary={summary} currency={currency} />
      </ErrorBoundary>

      {/* AUM trend chart */}
      <FundTrendChart
        data={chartSeries}
        currency={currency}
        slug={slug}
        fundName={fundMeta.product}
      />

      {/* Records table */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">
          All Records
        </h2>
        <DataTable records={fundRecords} currency={currency} />
      </div>
    </div>
  )
}



type FundHeaderProps = {
  product: string
  slug: string
  nav: number
  units: number
  firstDate: string
  lastDate: string
  recordCount: number
}

function FundHeader({
  product,
  slug,
  nav,
  units,
  firstDate,
  lastDate,
  recordCount,
}: FundHeaderProps) {
  const color = FUND_COLOURS[slug] ?? "#6366f1"

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
      {/* Colour accent bar */}
      <div
        className="h-12 w-1.5 rounded-full shrink-0 hidden sm:block"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {product}
          </h1>
          <span className="inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-lg bg-violet-50 text-violet-700 border border-violet-200">
            {slug}
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-0.5">
          {recordCount} trading days ·{" "}
          {formatDate(firstDate)} → {formatDate(lastDate)}
        </p>
      </div>

      {/* Quick stats: NAV + Units */}
      <div className="flex items-center gap-6 shrink-0">
        <div className="text-right">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
            Latest NAV
          </p>
          <p className="text-sm font-bold text-slate-800 tabular-nums">
            {formatNAV(nav)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
            Units
          </p>
          <p className="text-sm font-bold text-slate-800 tabular-nums">
            {formatNumber(units, 0)}
          </p>
        </div>
      </div>
    </div>
  )
}

function FundKPICards({ summary, currency }: { summary: FundSummary; currency: Currency }) {
  const accentColor = FUND_COLOURS[summary.slug] ?? "#6366f1"
  const latestAum = currency === "USD" ? summary.latestAumUsd : summary.latestAumNgn
  const totalGl   = currency === "USD" ? summary.totalGlUsd   : summary.totalGlNgn
  const glTrend   = totalGl > 0 ? "up" : totalGl < 0 ? "down" : "neutral"

  const fmt = useMemo(() => ({
    aumPrimary:   formatCurrency(latestAum, currency, { compact: true }),
    aumSecondary: currency === "USD"
      ? `≈ ${formatCurrency(summary.latestAumNgn, "NGN", { compact: true })} NGN`
      : `≈ ${formatCurrency(summary.latestAumUsd, "USD", { compact: true })} USD`,
    aumUsd:   formatCurrency(summary.latestAumUsd, "USD", { compact: true }),
    aumNgn:   formatCurrency(summary.latestAumNgn, "NGN", { compact: true }),
    gl:       formatGainLoss(totalGl, currency),
    glLabel:  `${totalGl >= 0 ? "gain" : "loss"} this period`,
    dateSpan: `${formatDate(summary.firstDate)} – ${formatDate(summary.lastDate)}`,
  }), [summary, currency, latestAum, totalGl])

  return (
    <section aria-label="Fund key performance indicators">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Latest AUM" value={fmt.aumPrimary} subValue={fmt.aumSecondary} accentColor={accentColor} icon="💼" />
        <KPICard label="AUM (USD)" value={fmt.aumUsd} subValue={`${fmt.aumNgn} NGN`} accentColor="#3b82f6" icon="🇺🇸" />
        <KPICard label="Period Gain / Loss" value={fmt.gl} trend={glTrend} trendLabel={fmt.glLabel} accentColor={glTrend === "up" ? "#059669" : glTrend === "down" ? "#dc2626" : "#94a3b8"} icon={glTrend === "up" ? "📈" : glTrend === "down" ? "📉" : "➡️"} />
        <KPICard label="Trading Days" value={`${summary.recordCount}`} subValue={fmt.dateSpan} accentColor={accentColor} icon="📅" />
      </div>
    </section>
  )
}

function Breadcrumb({ fundName }: { fundName: string }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
      <Link
        href="/"
        className="text-slate-400 hover:text-indigo-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
      >
        Overview
      </Link>
      <span className="text-slate-300" aria-hidden="true">/</span>
      <span className="text-slate-600 font-medium" aria-current="page">
        {fundName}
      </span>
    </nav>
  )
}