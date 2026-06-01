"use client"

import type { SortConfig, SortDirection, ColumnDef } from "@/types"

export type { ColumnDef }

type SortableHeaderProps = {
  column: ColumnDef
  sortConfig: SortConfig
  onSort: (key: string) => void
}

export function SortableHeader({
  column,
  sortConfig,
  onSort,
}: SortableHeaderProps) {
  const isActive = sortConfig.column === column.key
  const dir: SortDirection = sortConfig.direction

  const ariaSortValue =
    isActive
      ? dir === "asc"
        ? ("ascending" as const)
        : ("descending" as const)
      : undefined

  return (
    <th
      scope="col"
      aria-sort={ariaSortValue}
      onClick={column.sortable ? () => onSort(column.key) : undefined}
      onKeyDown={
        column.sortable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                onSort(column.key)
              }
            }
          : undefined
      }
      tabIndex={column.sortable ? 0 : undefined}
      role={column.sortable ? "columnheader" : "columnheader"}
      className={[
        "px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide",
        "select-none",
        column.align === "right" ? "text-right" : "text-left",
        column.width ?? "",
        column.sortable
          ? [
              "cursor-pointer hover:text-slate-700 transition-colors",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-inset",
              "focus-visible:ring-indigo-400",
            ].join(" ")
          : "cursor-default",
        // Subtle highlight on active sort column
        isActive ? "text-slate-600" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className="inline-flex items-center gap-1">
        {column.label}

        {/* Sort arrow — always rendered for sortable columns to reserve space */}
        {column.sortable && (
          <span
            aria-hidden="true"
            className={[
              "text-[10px] transition-all duration-150",
              isActive ? "opacity-100 text-indigo-500" : "opacity-25",
            ].join(" ")}
          >
            {isActive && dir === "asc" ? "↑" : "↓"}
          </span>
        )}
      </span>
    </th>
  )
}