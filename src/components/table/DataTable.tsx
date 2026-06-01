"use client"

import { useState, useMemo, useCallback } from "react"
import { Card } from "@/components/ui/Card"
import { ErrorBoundary } from "@/components/ui/ErrorBoundary"
import { EmptyState } from "@/components/ui/EmptyState"
import { Skeleton } from "@/components/ui/LoadingSpinner"
import { TableToolbar } from "@/components/table/TableToolbar"
import { SortableHeader, type ColumnDef } from "@/components/table/SortableHeader"
import { TableRow } from "@/components/table/TableRow"
import { Pagination } from "@/components/table/Pagination"
import { TABLE_PAGE_SIZE } from "@/lib/constants"
import type { FundRecord, SortConfig, Currency } from "@/types"


type DataTableProps = {
  records: FundRecord[]
  currency: Currency
  loading?: boolean
}
const COLUMNS: ColumnDef[] = [
  { key: "date",     label: "Date",      sortable: true,  align: "left",  width: "w-28" },
  { key: "product",  label: "Fund",      sortable: true,  align: "left"  },
  { key: "aum",      label: "AUM",       sortable: true,  align: "right" },
  { key: "nav",      label: "NAV",       sortable: false, align: "right", width: "w-24" },
  { key: "units",    label: "Units",     sortable: false, align: "right", width: "w-28" },
  { key: "daily_gl", label: "Daily G/L", sortable: true,  align: "right", width: "w-32" },
]
export function DataTable(props: DataTableProps) {
  return (
    <ErrorBoundary label="Data Table">
      <DataTableInner {...props} />
    </ErrorBoundary>
  )
}

function DataTableInner({ records, currency, loading = false }: DataTableProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    column: "date",
    direction: "desc",
  })
  const [page, setPage] = useState(1)

  const searched = useMemo(() => {
    if (!searchQuery.trim()) return records
    const q = searchQuery.toLowerCase().trim()
    return records.filter(
      (r) =>
        r.date.includes(q) ||
        r.product.toLowerCase().includes(q) ||
        r.slug.toLowerCase().includes(q)
    )
  }, [records, searchQuery])

  const sorted = useMemo(() => {
    const { column, direction } = sortConfig
    return [...searched].sort((a, b) => {
      let aVal: string | number
      let bVal: string | number

      switch (column) {
        case "date":     aVal = a.date;    bVal = b.date;    break
        case "product":  aVal = a.product; bVal = b.product; break
        case "aum":
          aVal = currency === "USD" ? a.aum_usd : a.aum_ngn
          bVal = currency === "USD" ? b.aum_usd : b.aum_ngn
          break
        case "daily_gl":
          aVal = currency === "USD" ? a.daily_gl_usd : a.daily_gl_ngn
          bVal = currency === "USD" ? b.daily_gl_usd : b.daily_gl_ngn
          break
        default:         aVal = a.date;    bVal = b.date
      }

      if (aVal < bVal) return direction === "asc" ? -1 : 1
      if (aVal > bVal) return direction === "asc" ? 1 : -1
      return 0
    })
  }, [searched, sortConfig, currency])
  const totalPages      = Math.max(1, Math.ceil(sorted.length / TABLE_PAGE_SIZE))
  const safePage        = Math.min(page, totalPages)
  const pageStart       = (safePage - 1) * TABLE_PAGE_SIZE
  const pageRows        = sorted.slice(pageStart, pageStart + TABLE_PAGE_SIZE)

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value)
      setPage(1)
    },
    []
  )

  const handleClearSearch = useCallback(() => {
    setSearchQuery("")
    setPage(1)
  }, [])

  const handleSort = useCallback((columnKey: string) => {
    setSortConfig((prev) => ({
      column: columnKey as SortConfig["column"],
      direction:
        prev.column === columnKey && prev.direction === "asc" ? "desc" : "asc",
    }))
    setPage(1)
  }, [])

 
  if (loading) return <TableSkeleton />
  return (
    <Card padding="none" className="overflow-hidden">

      {/* Toolbar — search + record count */}
      <TableToolbar
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onClearSearch={handleClearSearch}
        filteredCount={sorted.length}
        totalCount={records.length}
      />

      <div className="overflow-x-auto">
        <table className="w-full text-sm" aria-label="Fund records">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              {COLUMNS.map((col) => (
                <SortableHeader
                  key={col.key}
                  column={col}
                  sortConfig={sortConfig}
                  onSort={handleSort}
                />
              ))}
              <th
                scope="col"
                className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide text-right w-20"
              >
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-50">
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length + 1}>
                  <EmptyState
                    variant="no-results"
                    action={
                      searchQuery ? (
                        <button
                          onClick={handleClearSearch}
                          className="text-xs font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
                        >
                          Clear search
                        </button>
                      ) : undefined
                    }
                  />
                </td>
              </tr>
            ) : (
              pageRows.map((record, idx) => (
                <TableRow
                  key={`${record.date}--${record.slug}--${idx}`}
                  record={record}
                  currency={currency}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination — only shown when there is more than one page */}
      {totalPages > 1 && (
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalRows={sorted.length}
          pageSize={TABLE_PAGE_SIZE}
          onPageChange={setPage}
        />
      )}
    </Card>
  )
}

function TableSkeleton() {
  return (
    <Card padding="none">
      <div className="px-5 py-4 border-b border-slate-100 flex justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-7 w-48" />
      </div>
      <div className="p-5 space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
    </Card>
  )
}