
export type RawFundRecord = {
  date: string 
  product: string 
  slug: string 
  nav: number | null
  aum_usd: number | null
  aum_ngn: number | null
  daily_gl_usd: number | null 
  units: number | null
}

export type PortfolioMeta = {
  currency_fx_ngn_per_usd: number 
  products: string[]
  row_count: number
  notes: string
  generated_for: string
}

export type RawPortfolioData = {
  meta: PortfolioMeta
  records: RawFundRecord[]
}

export type FundRecord = {
  date: string 
  product: string
  slug: string
  nav: number 
  aum_usd: number 
  aum_ngn: number 
  daily_gl_usd: number 
  daily_gl_ngn: number 
  units: number
}


export type Currency = "USD" | "NGN"

export type DateRange = {
  from: string 
  to: string 
}

export type Filters = {
  currency: Currency
  dateRange: DateRange
  selectedFund: string
}

export type KPIData = {
  totalAumUsd: number
  totalAumNgn: number
  totalDailyGl: number
  fundCount: number
  currency: Currency
}

export type ChartDataPoint = {
  date: string
  total: number
  [fundSlug: string]: number | string
}


export type FundSummary = {
  product: string
  slug: string
  latestAumUsd: number
  latestAumNgn: number
  latestNav: number
  latestUnits: number
  totalGlUsd: number
  totalGlNgn: number
  recordCount: number
  firstDate: string
  lastDate: string
}
export type SortDirection = "asc" | "desc"

export type SortConfig = {
  column: keyof FundRecord
  direction: SortDirection
}

export type ColumnDef = {
  key: string
  label: string
  sortable: boolean
  align: "left" | "right"
  width?: string
}



export type Adjustment = {
  id: string 
  fundSlug: string
  fundProduct: string
  date: string
  gl_usd: number 
  note: string
  createdAt: string 
}


export type UseRawDataReturn = {
  records: FundRecord[]
  meta: PortfolioMeta | null
  fxRate: number
  isLoading: boolean
  error: string | null
}

export type UsePortfolioDataReturn = {
  filteredRecords: FundRecord[]
  kpis: KPIData
  overviewKpis: KPIData
  chartSeries: ChartDataPoint[]
  allSlugs: string[] 
}