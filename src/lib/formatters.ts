import type { Currency } from "@/types"

export function formatCurrency(
  value: number,
  currency: Currency,
  options: { compact?: boolean } = {}
): string {
  const useCompact =
    options.compact !== undefined ? options.compact : Math.abs(value) >= 1_000_000

  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: useCompact ? "compact" : "standard",
      maximumFractionDigits: useCompact ? 1 : 2,
    }).format(value)
  }

  // NGN — en-NG locale gives the ₦ symbol
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    notation: useCompact ? "compact" : "standard",
    maximumFractionDigits: useCompact ? 1 : 2,
  }).format(value)
}

export function formatGainLoss(value: number, currency: Currency): string {
  const abs = formatCurrency(Math.abs(value), currency)
  if (value > 0) return `+${abs}`
  if (value < 0) return `−${abs}` 
  return abs
}


export function formatDate(iso: string): string {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso 
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d)
}

export function formatMonthYear(iso: string): string {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
  }).format(d)
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
  }).format(d)
}
export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatNAV(value: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  }).format(value)
}

export function glColourClass(value: number): string {
  if (value > 0) return "text-emerald-600"
  if (value < 0) return "text-red-500"
  return "text-slate-400"
}

export function aumByCurrency(
  record: { aum_usd: number; aum_ngn: number },
  currency: Currency
): number {
  return currency === "USD" ? record.aum_usd : record.aum_ngn
}

export function glByCurrency(
  record: { daily_gl_usd: number; daily_gl_ngn: number },
  currency: Currency
): number {
  return currency === "USD" ? record.daily_gl_usd : record.daily_gl_ngn
}