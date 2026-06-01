"use client"

import { useMemo } from "react"
import type {
  FundRecord,
  UsePortfolioDataReturn,
  Currency,
  KPIData,
  ChartDataPoint,
  Adjustment,
} from "@/types"
import {
  filterByDateRange,
  filterByFund,
  computeKPIs,
  computeOverviewKPIs,
  buildChartSeries,
  applyAdjustments,
  getUniqueSlugs,
} from "@/lib/aggregations"
import type { Filters } from "@/types"
type UsePortfolioDataInput = {
  rawRecords: FundRecord[]
  filters: Filters
  adjustments: Adjustment[]
  fxRate: number
}

export function usePortfolioData({
  rawRecords,
  filters,
  adjustments,
  fxRate,
}: UsePortfolioDataInput): UsePortfolioDataReturn {
  const { currency, dateRange, selectedFund } = filters

  const withAdjustments = useMemo(
    () => applyAdjustments(rawRecords, adjustments, fxRate),
    [rawRecords, adjustments, fxRate]
  )

  const dateFiltered = useMemo(
    () => filterByDateRange(withAdjustments, dateRange.from, dateRange.to),
    [withAdjustments, dateRange.from, dateRange.to]
  )

  const filteredRecords = useMemo(
    () => filterByFund(dateFiltered, selectedFund),
    [dateFiltered, selectedFund]
  )


  const kpis: KPIData = useMemo(
    () => computeKPIs(filteredRecords, currency),
    [filteredRecords, currency]
  )
  const overviewKpis: KPIData = useMemo(
    () => computeOverviewKPIs(dateFiltered, currency),
    [dateFiltered, currency]
  )
  const chartSeries: ChartDataPoint[] = useMemo(
    () => buildChartSeries(dateFiltered, currency, selectedFund),
    [dateFiltered, currency, selectedFund]
  )

  const allSlugs: string[] = useMemo(
    () => getUniqueSlugs(rawRecords),
    [rawRecords]
  )

  return {
    filteredRecords,
    kpis,
    overviewKpis,
    chartSeries,
    allSlugs,
  }
}