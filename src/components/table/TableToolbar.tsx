"use client"

import { useId, type ChangeEvent } from "react"


type TableToolbarProps = {
  searchQuery: string
  onSearchChange: (e: ChangeEvent<HTMLInputElement>) => void
  onClearSearch: () => void
  filteredCount: number
  totalCount: number
}

export function TableToolbar({
  searchQuery,
  onSearchChange,
  onClearSearch,
  filteredCount,
  totalCount,
}: TableToolbarProps) {
  const searchId = useId()

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-b border-slate-100">

      {/* Left: label + count */}
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-semibold text-slate-700">Records</h2>
        <span className="text-xs text-slate-400 tabular-nums">
          ({filteredCount.toLocaleString()} of {totalCount.toLocaleString()})
        </span>
      </div>


      <div className="relative">
        <label htmlFor={searchId} className="sr-only">
          Search records by date or fund name
        </label>

        <span
          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none select-none"
          aria-hidden="true"
        >
          🔍
        </span>

        <input
          id={searchId}
          type="search"
          placeholder="Search date or fund…"
          value={searchQuery}
          onChange={onSearchChange}
          className={[
            "pl-7 pr-8 py-1.5 text-xs bg-slate-50 border rounded-lg",
            "w-full sm:w-56 transition-all placeholder:text-slate-400",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
            "focus:border-indigo-400 focus:bg-white",
            searchQuery ? "border-indigo-300 bg-white" : "border-slate-200",
          ].join(" ")}
        />

        {searchQuery && (
          <button
            type="button"
            onClick={onClearSearch}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}