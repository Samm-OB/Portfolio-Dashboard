import type {
  FundRecord,
  KPIData,
  ChartDataPoint,
  FundSummary,
  Currency,
  Adjustment,
} from "@/types"
export function filterByDateRange(
  records: FundRecord[],
  from: string,
  to: string
): FundRecord[] {
  return records.filter((r) => r.date >= from && r.date <= to)
}

export function filterByFund(
  records: FundRecord[],
  slug: string
): FundRecord[] {
  if (slug === "all") return records
  return records.filter((r) => r.slug === slug)
}



export function computeKPIs(
  records: FundRecord[],
  currency: Currency
): KPIData {
  const empty: KPIData = {
    totalAumUsd: 0,
    totalAumNgn: 0,
    totalDailyGl: 0,
    fundCount: 0,
    currency,
  }

  if (!records.length) return empty

  const latestByFund = new Map<string, FundRecord>()
  for (const r of records) {
    latestByFund.set(r.slug, r)
  }

  const latestRecords = Array.from(latestByFund.values())

  const totalAumUsd = latestRecords.reduce((sum, r) => sum + r.aum_usd, 0)
  const totalAumNgn = latestRecords.reduce((sum, r) => sum + r.aum_ngn, 0)

  const totalDailyGl = records.reduce((sum, r) => {
    return sum + (currency === "USD" ? r.daily_gl_usd : r.daily_gl_ngn)
  }, 0)

  return {
    totalAumUsd,
    totalAumNgn,
    totalDailyGl,
    fundCount: latestByFund.size,
    currency,
  }
}

export function computeOverviewKPIs(
  dateFilteredRecords: FundRecord[], // ALL funds, only date-filtered
  currency: Currency
): KPIData {
  return computeKPIs(dateFilteredRecords, currency)
}

export function buildChartSeries(
  records: FundRecord[],
  currency: Currency,
  selectedFund: string
): ChartDataPoint[] {
  const source =
    selectedFund === "all"
      ? records
      : records.filter((r) => r.slug === selectedFund)

  const byDate = new Map<string, ChartDataPoint>()

  for (const r of source) {
    const aum = currency === "USD" ? r.aum_usd : r.aum_ngn
    const existing = byDate.get(r.date)

    if (existing) {
      existing[r.slug] = aum
      existing.total = (existing.total as number) + aum
    } else {
      byDate.set(r.date, {
        date: r.date,
        [r.slug]: aum,
        total: aum,
      })
    }
  }

  return Array.from(byDate.values())
}
export function computeFundSummary(records: FundRecord[]): FundSummary | null {
  if (!records.length) return null

  const first = records[0]
  const last = records[records.length - 1]

  const totalGlUsd = records.reduce((sum, r) => sum + r.daily_gl_usd, 0)
  const totalGlNgn = records.reduce((sum, r) => sum + r.daily_gl_ngn, 0)

  return {
    product: last.product,
    slug: last.slug,
    latestAumUsd: last.aum_usd,
    latestAumNgn: last.aum_ngn,
    latestNav: last.nav,
    latestUnits: last.units,
    totalGlUsd,
    totalGlNgn,
    recordCount: records.length,
    firstDate: first.date,
    lastDate: last.date,
  }
}
export function applyAdjustments(
  records: FundRecord[],
  adjustments: Adjustment[],
  fxRate: number
): FundRecord[] {
  if (!adjustments.length) return records

  const map = new Map<string, FundRecord>()
  for (const r of records) {
    map.set(`${r.date}__${r.slug}`, { ...r })
  }

  for (const adj of adjustments) {
    const key = `${adj.date}__${adj.fundSlug}`
    const existing = map.get(key)
    if (existing) {
      map.set(key, {
        ...existing,
        daily_gl_usd: existing.daily_gl_usd + adj.gl_usd,
        daily_gl_ngn: existing.daily_gl_ngn + adj.gl_usd * fxRate,
      })
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  )
}

export function getUniqueSlugs(records: FundRecord[]): string[] {
  return Array.from(new Set(records.map((r) => r.slug))).sort()
}