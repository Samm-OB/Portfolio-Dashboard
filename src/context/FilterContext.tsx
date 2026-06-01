"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from "react"
import type { Filters, Currency, DateRange } from "@/types"
import { DEFAULT_FILTERS, STORAGE_KEYS } from "@/lib/constants"

// ─────────────────────────────────────────────────────────────────────────────
// CONTEXT SHAPE
// ─────────────────────────────────────────────────────────────────────────────

type FilterContextValue = {
  filters: Filters
  setCurrency: (currency: Currency) => void
  setDateRange: (range: DateRange) => void
  setSelectedFund: (slug: string) => void
  resetFilters: () => void
}

const FilterContext = createContext<FilterContextValue | null>(null)

// ─────────────────────────────────────────────────────────────────────────────
// PERSISTENCE HELPERS  (folded in from usePersistedFilters.ts)
//
// readPersistedFilters — called once synchronously before first render to
//   avoid a flash of default state.
// useSyncFilters — hook that writes to localStorage on every filter change,
//   skipping the initial render (we just read, no point writing back).
// ─────────────────────────────────────────────────────────────────────────────

function readPersistedFilters(): Filters {
  if (typeof window === "undefined") return DEFAULT_FILTERS
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.filters)
    if (!raw) return DEFAULT_FILTERS
    return mergeWithDefaults(JSON.parse(raw) as Partial<Filters>)
  } catch {
    window.localStorage.removeItem(STORAGE_KEYS.filters)
    return DEFAULT_FILTERS
  }
}

function useSyncFilters(filters: Filters): void {
  const isFirstRender = useRef(true)
  useEffect(() => {
    if (isFirstRender.current) { isFirstRender.current = false; return }
    if (typeof window === "undefined") return
    try {
      window.localStorage.setItem(STORAGE_KEYS.filters, JSON.stringify(filters))
    } catch (err) {
      console.warn("[FilterContext] Could not write to localStorage:", err)
    }
  }, [filters])
}

function mergeWithDefaults(partial: Partial<Filters>): Filters {
  const currency =
    partial.currency === "USD" || partial.currency === "NGN"
      ? partial.currency
      : DEFAULT_FILTERS.currency

  const dateRange = isValidDateRange(partial.dateRange)
    ? partial.dateRange
    : DEFAULT_FILTERS.dateRange

  const selectedFund =
    typeof partial.selectedFund === "string" && partial.selectedFund.length > 0
      ? partial.selectedFund
      : DEFAULT_FILTERS.selectedFund

  return { currency, dateRange, selectedFund }
}

function isValidDateRange(range: unknown): range is { from: string; to: string } {
  if (!range || typeof range !== "object") return false
  const r = range as Record<string, unknown>
  return (
    typeof r.from === "string" &&
    typeof r.to === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(r.from) &&
    /^\d{4}-\d{2}-\d{2}$/.test(r.to) &&
    r.from <= r.to
  )
}

// Read once at module level — before any component renders
const initialFilters = readPersistedFilters()

// ─────────────────────────────────────────────────────────────────────────────
// PROVIDER
// ─────────────────────────────────────────────────────────────────────────────

export function FilterProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<Filters>(initialFilters)

  // Keep localStorage in sync on every change
  useSyncFilters(filters)

  const setCurrency = useCallback((currency: Currency) => {
    setFilters((prev) => ({ ...prev, currency }))
  }, [])

  const setDateRange = useCallback((dateRange: DateRange) => {
    setFilters((prev) => ({ ...prev, dateRange }))
  }, [])

  const setSelectedFund = useCallback((selectedFund: string) => {
    setFilters((prev) => ({ ...prev, selectedFund }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS)
  }, [])

  return (
    <FilterContext.Provider
      value={{ filters, setCurrency, setDateRange, setSelectedFund, resetFilters }}
    >
      {children}
    </FilterContext.Provider>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// CONSUMER HOOK
// ─────────────────────────────────────────────────────────────────────────────

export function useFilters(): FilterContextValue {
  const ctx = useContext(FilterContext)
  if (!ctx) throw new Error("useFilters must be used within a <FilterProvider>")
  return ctx
}