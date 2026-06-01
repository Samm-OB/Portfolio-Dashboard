"use client"

import { useMemo } from "react"

type PaginationProps = {
  currentPage: number
  totalPages: number
  totalRows: number
  pageSize: number
  onPageChange: (page: number) => void
}

export function Pagination({
  currentPage,
  totalPages,
  totalRows,
  pageSize,
  onPageChange,
}: PaginationProps) {
  const start = (currentPage - 1) * pageSize + 1
  const end   = Math.min(currentPage * pageSize, totalRows)

  // Visible page numbers — window of ±2 around the current page
  const pageNumbers = useMemo<number[]>(() => {
    const delta = 2
    const left  = Math.max(1, currentPage - delta)
    const right = Math.min(totalPages, currentPage + delta)
    const range: number[] = []
    for (let i = left; i <= right; i++) range.push(i)
    return range
  }, [currentPage, totalPages])

  const showLeadingEllipsis  = pageNumbers[0] > 2
  const showLeadingFirst     = pageNumbers[0] > 1
  const showTrailingEllipsis = pageNumbers[pageNumbers.length - 1] < totalPages - 1
  const showTrailingLast     = pageNumbers[pageNumbers.length - 1] < totalPages


  const btnBase =
    "min-w-[28px] h-7 px-1.5 rounded-md text-xs font-medium transition-colors " +
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"

  const btnNav =
    btnBase +
    " text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"

  const btnPage = (active: boolean) =>
    btnBase +
    (active
      ? " bg-indigo-600 text-white shadow-sm cursor-default"
      : " text-slate-600 hover:bg-slate-100")

  return (
    <nav
      className="flex flex-col sm:flex-row items-center justify-between gap-2 px-5 py-3 border-t border-slate-100"
      aria-label="Table pagination"
    >
      <p className="text-xs text-slate-400 tabular-nums order-2 sm:order-1">
        Showing{" "}
        <span className="font-medium text-slate-600">{start}–{end}</span>{" "}
        of{" "}
        <span className="font-medium text-slate-600">
          {totalRows.toLocaleString()}
        </span>{" "}
        records
      </p>


      <div className="flex items-center gap-1 order-1 sm:order-2">

        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Go to previous page"
          className={btnNav}
        >
          ‹
        </button>

        {showLeadingFirst && (
          <button
            onClick={() => onPageChange(1)}
            aria-label="Go to page 1"
            className={btnPage(false)}
          >
            1
          </button>
        )}

        {showLeadingEllipsis && (
          <span
            className="text-xs text-slate-300 px-1 select-none"
            aria-hidden="true"
          >
            …
          </span>
        )}


        {pageNumbers.map((n) => (
          <button
            key={n}
            onClick={() => (n !== currentPage ? onPageChange(n) : undefined)}
            aria-label={`Go to page ${n}`}
            aria-current={n === currentPage ? "page" : undefined}
            className={btnPage(n === currentPage)}
          >
            {n}
          </button>
        ))}

        {showTrailingEllipsis && (
          <span
            className="text-xs text-slate-300 px-1 select-none"
            aria-hidden="true"
          >
            …
          </span>
        )}


        {showTrailingLast && (
          <button
            onClick={() => onPageChange(totalPages)}
            aria-label={`Go to page ${totalPages}`}
            className={btnPage(false)}
          >
            {totalPages}
          </button>
        )}


        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Go to next page"
          className={btnNav}
        >
          ›
        </button>
      </div>
    </nav>
  )
}