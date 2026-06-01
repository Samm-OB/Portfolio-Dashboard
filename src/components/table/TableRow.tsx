"use client"

import Link from "next/link"
import {
  formatCurrency,
  formatGainLoss,
  formatDate,
  formatNAV,
  formatNumber,
  glColourClass,
} from "@/lib/formatters"
import { FUND_COLOURS } from "@/lib/constants"
import type { FundRecord, Currency } from "@/types"


type TableRowProps = {
  record: FundRecord
  currency: Currency
}

export function TableRow({ record, currency }: TableRowProps) {
  const aum = currency === "USD" ? record.aum_usd : record.aum_ngn
  const gl  = currency === "USD" ? record.daily_gl_usd : record.daily_gl_ngn
  const fundColor = FUND_COLOURS[record.slug] ?? "#94a3b8"

  return (
    <tr className="hover:bg-slate-50/70 transition-colors duration-100 group">

      <td className="px-4 py-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">
        {formatDate(record.date)}
      </td>


      <td className="px-4 py-3">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="h-2 w-2 rounded-full shrink-0"
            style={{ backgroundColor: fundColor }}
            aria-hidden="true"
          />
          <span className="text-xs font-medium text-slate-700 truncate">
            {record.product}
          </span>
        </div>
      </td>
      <td className="px-4 py-3 text-right text-xs tabular-nums text-slate-700 whitespace-nowrap">
        {formatCurrency(aum, currency, { compact: true })}
      </td>


      <td className="px-4 py-3 text-right text-xs tabular-nums text-slate-500">
        {formatNAV(record.nav)}
      </td>

      <td className="px-4 py-3 text-right text-xs tabular-nums text-slate-500 whitespace-nowrap">
        {formatNumber(record.units, 0)}
      </td>


      <td className="px-4 py-3 text-right whitespace-nowrap">
        <span
          className={[
            "text-xs tabular-nums font-medium",
            glColourClass(gl),
          ].join(" ")}
        >
          {formatGainLoss(gl, currency)}
        </span>
      </td>

      <td className="px-4 py-3 text-right">
        <Link
          href={`/fund/${record.slug}`}
          aria-label={`View ${record.product} detail`}
          className={[
            "text-xs font-medium text-indigo-500 hover:text-indigo-700",
            "opacity-0 group-hover:opacity-100 focus:opacity-100",
            "transition-opacity duration-100",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded",
          ].join(" ")}
        >
          View&nbsp;→
        </Link>
      </td>
    </tr>
  )
}