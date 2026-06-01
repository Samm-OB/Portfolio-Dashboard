"use client"

import { useState, useEffect } from "react"
import type { UseRawDataReturn, RawPortfolioData, FundRecord, PortfolioMeta } from "@/types"
import { sanitizeRecords } from "@/lib/sanitize"
import { PORTFOLIO_DATA_URL, FX_RATE_FALLBACK } from "@/lib/constants"


export function useRawData(): UseRawDataReturn {
  const [records, setRecords] = useState<FundRecord[]>([])
  const [meta, setMeta] = useState<PortfolioMeta | null>(null)
  const [fxRate, setFxRate] = useState<number>(FX_RATE_FALLBACK)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    
    const controller = new AbortController()

    async function load() {
      try {
        setIsLoading(true)
        setError(null)

        const res = await fetch(PORTFOLIO_DATA_URL, {
          signal: controller.signal,
    
          cache: "force-cache",
        })

        if (!res.ok) {
          throw new Error(
            `Failed to load portfolio data: ${res.status} ${res.statusText}`
          )
        }

        
        let raw: RawPortfolioData

        try {
          raw = await res.json()
        } catch {
          throw new Error(
            "Portfolio data file is not valid JSON. Check public/portfolio_dataset.json."
          )
        }
        if (!raw?.records || !Array.isArray(raw.records)) {
          throw new Error(
            'Portfolio data is missing a "records" array. Check the JSON structure.'
          )
        }

 
        const { records: sanitized, fxRate: rate } = sanitizeRecords(raw)

        setRecords(sanitized)
        setMeta(raw.meta ?? null)
        setFxRate(rate)
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return

        const message =
          err instanceof Error
            ? err.message
            : "An unexpected error occurred while loading portfolio data."

        setError(message)
        console.error("[useRawData]", message)
      } finally {
        setIsLoading(false)
      }
    }

    load()

    return () => controller.abort()
  }, []) 

  return { records, meta, fxRate, isLoading, error }
}