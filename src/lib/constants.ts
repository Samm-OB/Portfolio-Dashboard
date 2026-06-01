import type { Filters } from "@/types"

export const FUNDS = [
  { product: "Money Market Fund", slug: "money-market" },
  { product: "Eurobond Fund", slug: "eurobond" },
  { product: "Equity Fund", slug: "equity" },
  { product: "Balanced Fund", slug: "balanced" },
  { product: "Dollar Fund", slug: "dollar" },
] as const

export type FundSlug = (typeof FUNDS)[number]["slug"]

export const ALL_FUNDS_SLUG = "all" as const

export const DATASET_START = "2025-01-02"
export const DATASET_END = "2025-03-28"

export const DEFAULT_DATE_RANGE = {
  from: DATASET_START,
  to: DATASET_END,
}

export const DEFAULT_FILTERS: Filters = {
  currency: "USD",
  dateRange: DEFAULT_DATE_RANGE,
  selectedFund: ALL_FUNDS_SLUG,
}

export const FX_RATE_FALLBACK = 1550

export const TABLE_PAGE_SIZE = 15

export const FUND_COLOURS: Record<string, string> = {
  "money-market": "#6366f1", 
  "eurobond": "#10b981", 
  equity: "#f59e0b", 
  balanced: "#3b82f6", 
  dollar: "#8b5cf6", 
  all: "#64748b", 
}

export const STORAGE_KEYS = {
  filters: "portfolio_dashboard_filters",
} as const

export const PORTFOLIO_DATA_URL = "/portfolio_dataset.json"