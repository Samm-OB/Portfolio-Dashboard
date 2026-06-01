"use client"

import { useState, useCallback, useMemo } from "react"
import { GlobalFilterBar } from "@/components/filters/GlobalFilterBar"
import { KPICard } from "@/components/kpi/KPICard"
import { AUMTrendChart } from "@/components/chart/AUMTrendChart"
import { DataTable } from "@/components/table/DataTable"
import { AdjustmentForm } from "@/components/forms/AdjustmentForm"
import { PageLoader } from "@/components/ui/LoadingSpinner"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorBoundary } from "@/components/ui/ErrorBoundary"
import { useRawData } from "@/hooks/useRawData"
import { usePortfolioData } from "@/hooks/usePortfolioData"
import { useFilters } from "@/context/FilterContext"
import { formatCurrency, formatGainLoss, formatNumber } from "@/lib/formatters"
import { FUND_COLOURS, ALL_FUNDS_SLUG } from "@/lib/constants"
import type { Adjustment, KPIData } from "@/types"
export default function OverviewPage() {
 
  const { records: rawRecords, fxRate, isLoading, error } = useRawData()
  const { filters } = useFilters()


  const [adjustments, setAdjustments] = useState<Adjustment[]>([])

  const handleAdjustment = useCallback((adj: Adjustment) => {
    setAdjustments((prev) => [...prev, adj])
  }, [])

  const { filteredRecords, overviewKpis, chartSeries } = usePortfolioData({
    rawRecords,
    filters,
    adjustments,
    fxRate,
  })


  if (isLoading) return <PageLoader />

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <EmptyState
          variant="error"
          title="Failed to load portfolio data"
          description={error}
          action={
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              Retry
            </button>
          }
        />
      </div>
    )
  }


  if (!isLoading && rawRecords.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <EmptyState
          variant="no-data"
          title="No portfolio data found"
          description="Make sure portfolio_dataset.json is in your /public directory."
        />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Page header */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Portfolio Overview
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {rawRecords.length.toLocaleString()} records across{" "}
              {overviewKpis.fundCount} funds
              {adjustments.length > 0 && (
                <span className="ml-2 text-xs font-medium text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                  {adjustments.length} adjustment{adjustments.length !== 1 ? "s" : ""} applied
                </span>
              )}
            </p>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-[11px] text-slate-400 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
            <span aria-hidden="true">🛡️</span>
            <span>Nulls coerced · Out-of-order dates sorted</span>
          </div>
        </div>
      </div>

    
      <GlobalFilterBar />

    
      <ErrorBoundary label="KPI Cards">
        <KPICards kpis={overviewKpis} selectedFund={filters.selectedFund} />
      </ErrorBoundary>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AUMTrendChart
            data={chartSeries}
            currency={filters.currency}
            selectedFund={filters.selectedFund}
          />
        </div>
        <div className="lg:col-span-1">
          <AdjustmentForm onSubmit={handleAdjustment} className="h-full" />
        </div>
      </div>

    
      <DataTable
        records={filteredRecords}
        currency={filters.currency}
      />

      {adjustments.length > 0 && (
        <AdjustmentLog adjustments={adjustments} />
      )}
    </div>
  )
}
function KPICards({ kpis, selectedFund }: { kpis: KPIData; selectedFund: string }) {
  const { totalAumUsd, totalAumNgn, totalDailyGl, fundCount, currency } = kpis
  const glTrend = totalDailyGl > 0 ? "up" : totalDailyGl < 0 ? "down" : "neutral"
  const accent = selectedFund === ALL_FUNDS_SLUG ? "#6366f1" : (FUND_COLOURS[selectedFund] ?? "#6366f1")

  const formatted = useMemo(() => ({
    aumPrimary: formatCurrency(currency === "USD" ? totalAumUsd : totalAumNgn, currency, { compact: true }),
    aumSecondary: currency === "USD"
      ? `≈ ${formatCurrency(totalAumNgn, "NGN", { compact: true })} NGN`
      : `≈ ${formatCurrency(totalAumUsd, "USD", { compact: true })} USD`,
    gl: formatGainLoss(totalDailyGl, currency),
    glLabel: `${totalDailyGl >= 0 ? "gain" : "loss"} this period`,
    funds: formatNumber(fundCount, 0),
  }), [currency, totalAumUsd, totalAumNgn, totalDailyGl, fundCount])

  return (
    <section aria-label="Key performance indicators">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total AUM" value={formatted.aumPrimary} subValue={formatted.aumSecondary} accentColor={accent} icon="💼" />
        <KPICard label="AUM (USD)" value={formatCurrency(totalAumUsd, "USD", { compact: true })} subValue={`${formatCurrency(totalAumNgn, "NGN", { compact: true })} NGN`} accentColor="#3b82f6" icon="🇺🇸" />
        <KPICard label="Period Gain / Loss" value={formatted.gl} trend={glTrend} trendLabel={formatted.glLabel} accentColor={glTrend === "up" ? "#059669" : glTrend === "down" ? "#dc2626" : "#94a3b8"} icon={glTrend === "up" ? "📈" : glTrend === "down" ? "📉" : "➡️"} />
        <KPICard
          label={selectedFund === ALL_FUNDS_SLUG ? "Active Funds" : "Fund"}
          value={selectedFund === ALL_FUNDS_SLUG ? `${formatted.funds} funds` : "1 fund"}
          subValue={selectedFund === ALL_FUNDS_SLUG ? "in current view" : selectedFund.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
          accentColor={accent} icon="🏦"
        />
      </div>
    </section>
  )
}


function AdjustmentLog({ adjustments }: { adjustments: Adjustment[] }) {
  return (
    <section aria-label="Adjustment log" className="animate-fade-in">
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-amber-800 mb-3 flex items-center gap-2">
          <span aria-hidden="true">📋</span>
          Adjustment Log
          <span className="text-xs font-normal text-amber-600">
            ({adjustments.length} entr{adjustments.length !== 1 ? "ies" : "y"})
          </span>
        </h2>
        <div className="space-y-2">
          {[...adjustments].reverse().map((adj) => (
            <div
              key={adj.id}
              className="flex flex-wrap items-start gap-x-4 gap-y-1 text-xs text-amber-900 bg-white/60 rounded-lg px-3 py-2 border border-amber-100"
            >
              <span className="font-semibold">{adj.fundProduct}</span>
              <span className="text-amber-600">{adj.date}</span>
              <span className={adj.gl_usd >= 0 ? "text-emerald-600 font-medium" : "text-red-500 font-medium"}>
                {adj.gl_usd >= 0 ? "+" : ""}
                {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(adj.gl_usd)}
              </span>
              {adj.note && (
                <span className="text-amber-600 italic">{adj.note}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}