"use client"

import { useFilters } from "@/context/FilterContext"
import { FUNDS, ALL_FUNDS_SLUG, DATASET_START, DATASET_END, FUND_COLOURS } from "@/lib/constants"
import type { Currency } from "@/types"



export function GlobalFilterBar() {
  const { filters, setCurrency, setDateRange, setSelectedFund, resetFilters } =
    useFilters()

  const isDirty =
    filters.currency !== "USD" ||
    filters.dateRange.from !== DATASET_START ||
    filters.dateRange.to !== DATASET_END ||
    filters.selectedFund !== ALL_FUNDS_SLUG

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap bg-white border border-slate-200/80 rounded-xl px-4 py-3 shadow-sm">

      {/* Left label */}
      <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest shrink-0">
        Filters
      </span>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:flex-wrap flex-1 sm:gap-3">

       
        <CurrencyToggle
          value={filters.currency}
          onChange={setCurrency}
        />


        <DateRangeFilter
          from={filters.dateRange.from}
          to={filters.dateRange.to}
          onChange={(from, to) => setDateRange({ from, to })}
        />

        <FundSelector
          value={filters.selectedFund}
          onChange={setSelectedFund}
        />

      </div>

      {isDirty && (
        <button
          onClick={resetFilters}
          aria-label="Reset all filters to defaults"
          className="shrink-0 text-xs font-medium text-slate-400 hover:text-red-500 transition-colors px-2 py-1 rounded-md hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        >
          ✕ Reset
        </button>
      )}
    </div>
  )
}

type CurrencyToggleProps = {
  value: Currency
  onChange: (c: Currency) => void
}

function CurrencyToggle({ value, onChange }: CurrencyToggleProps) {
  return (
    <div
      role="group"
      aria-label="Currency"
      className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 gap-0.5"
    >
      {(["USD", "NGN"] as Currency[]).map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          aria-pressed={value === c}
          className={[
            "px-3 py-1 text-xs font-semibold rounded-md transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
            value === c
              ? "bg-white text-indigo-700 shadow-sm border border-slate-200"
              : "text-slate-500 hover:text-slate-700",
          ].join(" ")}
        >
          {c === "USD" ? "$ USD" : "₦ NGN"}
        </button>
      ))}
    </div>
  )
}


type DateRangeFilterProps = {
  from: string
  to: string
  onChange: (from: string, to: string) => void
}

function DateRangeFilter({ from, to, onChange }: DateRangeFilterProps) {
  return (
    <div
      role="group"
      aria-label="Date range"
      className="flex items-center gap-1.5"
    >
      <label htmlFor="filter-date-from" className="text-xs text-slate-400 shrink-0">
        From
      </label>
      <input
        id="filter-date-from"
        type="date"
        value={from}
        min={DATASET_START}
        max={to}
        onChange={(e) => {
          if (e.target.value) onChange(e.target.value, to)
        }}
        className="text-xs text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus:border-indigo-400 transition-colors cursor-pointer"
        aria-label="Start date"
      />

      <span className="text-xs text-slate-300" aria-hidden="true">→</span>

      <label htmlFor="filter-date-to" className="text-xs text-slate-400 shrink-0">
        To
      </label>
      <input
        id="filter-date-to"
        type="date"
        value={to}
        min={from}
        max={DATASET_END}
        onChange={(e) => {
          if (e.target.value) onChange(from, e.target.value)
        }}
        className="text-xs text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus:border-indigo-400 transition-colors cursor-pointer"
        aria-label="End date"
      />
    </div>
  )
}

type FundSelectorProps = {
  value: string
  onChange: (slug: string) => void
}

function FundSelector({ value, onChange }: FundSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      {/* Colour dot for the selected fund */}
      {value !== ALL_FUNDS_SLUG && (
        <span
          className="h-2.5 w-2.5 rounded-full shrink-0 transition-colors duration-200"
          style={{ backgroundColor: FUND_COLOURS[value] ?? "#94a3b8" }}
          aria-hidden="true"
        />
      )}

      <label htmlFor="filter-fund" className="sr-only">
        Fund
      </label>
      <select
        id="filter-fund"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="text-xs text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 pr-7 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus:border-indigo-400 transition-colors cursor-pointer appearance-none bg-no-repeat"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='m19.5 8.25-7.5 7.5-7.5-7.5'/%3E%3C/svg%3E")`,
          backgroundPosition: "right 6px center",
          backgroundSize: "14px",
        }}
        aria-label="Select fund"
      >
        <option value={ALL_FUNDS_SLUG}>All Funds</option>
        {FUNDS.map((f) => (
          <option key={f.slug} value={f.slug}>
            {f.product}
          </option>
        ))}
      </select>
    </div>
  )
}