import type { RawPortfolioData, FundRecord } from "@/types"
import { FX_RATE_FALLBACK } from "@/lib/constants"


export type SanitizeResult = {
  records: FundRecord[]
  fxRate: number
  warnings: string[]
}

export function sanitizeRecords(raw: RawPortfolioData): SanitizeResult {
  const warnings: string[] = []

  const fxRate =
    typeof raw.meta?.currency_fx_ngn_per_usd === "number" &&
    raw.meta.currency_fx_ngn_per_usd > 0
      ? raw.meta.currency_fx_ngn_per_usd
      : FX_RATE_FALLBACK

  if (fxRate === FX_RATE_FALLBACK) {
    warnings.push(
      `meta.currency_fx_ngn_per_usd missing or invalid — using fallback ${FX_RATE_FALLBACK}`
    )
  }

 
  const sanitized: FundRecord[] = []

  for (let i = 0; i < raw.records.length; i++) {
    const r = raw.records[i]

    const parsedDate = new Date(r.date)
    if (!r.date || isNaN(parsedDate.getTime())) {
      warnings.push(
        `Record[${i}] "${r.product}" has invalid date "${r.date}" — skipped`
      )
      continue
    }

    const coerce = (
      value: number | null | undefined,
      field: string
    ): number => {
      if (value === null || value === undefined || isNaN(value as number)) {
        warnings.push(
          `Record[${i}] ${r.date} / "${r.product}": ${field} is ${value} — coerced to 0`
        )
        return 0
      }
      return value
    }

    const gl_usd = coerce(r.daily_gl_usd, "daily_gl_usd")

    sanitized.push({
      date: r.date,
      product: r.product ?? "Unknown Fund",
      slug: r.slug ?? slugify(r.product ?? "unknown"),
      nav: coerce(r.nav, "nav"),
      aum_usd: coerce(r.aum_usd, "aum_usd"),
      aum_ngn: coerce(r.aum_ngn, "aum_ngn"),
      daily_gl_usd: gl_usd,
      daily_gl_ngn: round(gl_usd * fxRate, 2), // derived
      units: coerce(r.units, "units"),
    })
  }

  sanitized.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  )

  if (warnings.length > 0) {
    if (process.env.NODE_ENV === "development") {
      console.group("[sanitizeRecords] Data quality warnings")
      warnings.forEach((w) => console.warn(w))
      console.groupEnd()
    }
  }

  return { records: sanitized, fxRate, warnings }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

function round(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals)
  return Math.round(value * factor) / factor
}