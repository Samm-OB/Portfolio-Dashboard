"use client"

import { useMemo } from "react"
import { KPICard } from "./KPICard"
import { ErrorBoundary } from "@/components/ui/ErrorBoundary"
import { formatCurrency, formatGainLoss, formatNumber, glColourClass } from "@/lib/formatters"
import { FUND_COLOURS, ALL_FUNDS_SLUG } from "@/lib/constants"
import type { KPIData } from "@/types"


type KPISectionProps = {
  kpis: KPIData
  selectedFund: string
  loading?: boolean
}

export function KPISection({ kpis, selectedFund, loading = false }: KPISectionProps) {
  return (
    <ErrorBoundary label="KPI Cards">
      <KPISectionInner kpis={kpis} selectedFund={selectedFund} loading={loading} />
    </ErrorBoundary>
  )
}

function KPISectionInner({ kpis, selectedFund, loading }: KPISectionProps) {
  const { totalAumUsd, totalAumNgn, totalDailyGl, fundCount, currency } = kpis


  const glTrend = totalDailyGl > 0 ? "up" : totalDailyGl < 0 ? "down" : "neutral"

  const accent =
    selectedFund === ALL_FUNDS_SLUG
      ? "#6366f1"
      : (FUND_COLOURS[selectedFund] ?? "#6366f1")


  const formatted = useMemo(() => ({
    aumPrimary: formatCurrency(
      currency === "USD" ? totalAumUsd : totalAumNgn,
      currency,
      { compact: true }
    ),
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

        {/* Card 1 — Total AUM */}
        <KPICard
          label="Total AUM"
          value={formatted.aumPrimary}
          subValue={formatted.aumSecondary}
          accentColor={accent}
          icon="💼"
          loading={loading}
        />
        <KPICard
          label="AUM (USD)"
          value={formatCurrency(totalAumUsd, "USD", { compact: true })}
          subValue={`${formatCurrency(totalAumNgn, "NGN", { compact: true })} NGN`}
          accentColor="#3b82f6"
          icon="🇺🇸"
          loading={loading}
        />


        <KPICard
          label="Period Gain / Loss"
          value={formatted.gl}
          trend={glTrend}
          trendLabel={formatted.glLabel}
          accentColor={glTrend === "up" ? "#059669" : glTrend === "down" ? "#dc2626" : "#94a3b8"}
          icon={glTrend === "up" ? "📈" : glTrend === "down" ? "📉" : "➡️"}
          loading={loading}
        />


        <KPICard
          label={selectedFund === ALL_FUNDS_SLUG ? "Active Funds" : "Fund"}
          value={
            selectedFund === ALL_FUNDS_SLUG
              ? `${formatted.funds} funds`
              : "1 fund"
          }
          subValue={
            selectedFund === ALL_FUNDS_SLUG
              ? "in current view"
              : selectedFund.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
          }
          accentColor={accent}
          icon="🏦"
          loading={loading}
        />
      </div>
    </section>
  )
}