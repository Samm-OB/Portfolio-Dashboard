"use client"

import { useState, useCallback, useId } from "react"
import { v4 as uuidv4 } from "uuid"
import { Card, CardHeader, CardTitle } from "@/components/ui/Card"
import { FUNDS, DATASET_START, DATASET_END } from "@/lib/constants"
import { formatCurrency } from "@/lib/formatters"
import type { Adjustment } from "@/types"


type AdjustmentFormProps = {
  onSubmit: (adjustment: Adjustment) => void
  className?: string
}

type FormValues = {
  fundSlug: string
  date: string
  amountStr: string   // raw input — we parse on submit
  note: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const EMPTY_FORM: FormValues = {
  fundSlug: "",
  date: "",
  amountStr: "",
  note: "",
}

export function AdjustmentForm({ onSubmit, className = "" }: AdjustmentFormProps) {
  const formId = useId()
  const [values, setValues] = useState<FormValues>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const set = useCallback(
    (field: keyof FormValues) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setValues((prev) => ({ ...prev, [field]: e.target.value }))
        // Clear that field's error on change
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
        setSuccessMsg(null)
      },
    [errors]
  )

  function validate(vals: FormValues): FormErrors {
    const errs: FormErrors = {}

    if (!vals.fundSlug) {
      errs.fundSlug = "Please select a fund."
    }

    if (!vals.date) {
      errs.date = "Please enter a date."
    } else if (vals.date < DATASET_START || vals.date > DATASET_END) {
      errs.date = `Date must be between ${DATASET_START} and ${DATASET_END}.`
    }

    if (!vals.amountStr.trim()) {
      errs.amountStr = "Please enter an amount."
    } else {
      const parsed = parseFloat(vals.amountStr)
      if (isNaN(parsed)) {
        errs.amountStr = "Amount must be a number (e.g. 5000 or -3200.50)."
      } else if (parsed === 0) {
        errs.amountStr = "Amount must be non-zero."
      }
    }

    return errs
  }

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()

      const errs = validate(values)
      if (Object.keys(errs).length > 0) {
        setErrors(errs)
        return
      }

      setSubmitting(true)

      const fund = FUNDS.find((f) => f.slug === values.fundSlug)
      const gl_usd = parseFloat(values.amountStr)

      const adjustment: Adjustment = {
        id: uuidv4(),
        fundSlug: values.fundSlug,
        fundProduct: fund?.product ?? values.fundSlug,
        date: values.date,
        gl_usd,
        note: values.note.trim(),
        createdAt: new Date().toISOString(),
      }

      onSubmit(adjustment)


      setValues((prev) => ({
        ...EMPTY_FORM,
        fundSlug: prev.fundSlug,
      }))
      setErrors({})
      setSuccessMsg(
        `Adjustment of ${formatCurrency(Math.abs(gl_usd), "USD")} ${gl_usd >= 0 ? "gain" : "loss"} recorded for ${fund?.product ?? values.fundSlug}.`
      )
      setSubmitting(false)
    },
    [values, onSubmit]
  )

  const inputBase = [
    "w-full text-sm text-slate-800 bg-white border rounded-lg px-3 py-2",
    "placeholder:text-slate-400 transition-colors",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus:border-indigo-400",
  ].join(" ")

  const labelBase = "block text-xs font-semibold text-slate-600 mb-1"
  const errorBase = "mt-1 text-xs text-red-500"

  return (
    <Card className={className} padding="none">
      <div className="px-5 pt-5 pb-4 border-b border-slate-100">
        <CardHeader>
          <CardTitle>Manual Adjustment</CardTitle>
          <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full uppercase tracking-wide">
            Extended
          </span>
        </CardHeader>
        <p className="text-xs text-slate-400 -mt-2">
          Record a G/L correction for a fund and date. Updates the dashboard immediately.
        </p>
      </div>

      <form
        id={formId}
        onSubmit={handleSubmit}
        noValidate
        className="px-5 py-5 space-y-4"
        aria-label="Manual adjustment form"
      >

        {/* Fund selector */}
        <div>
          <label htmlFor={`${formId}-fund`} className={labelBase}>
            Fund <span className="text-red-400" aria-hidden="true">*</span>
          </label>
          <select
            id={`${formId}-fund`}
            value={values.fundSlug}
            onChange={set("fundSlug")}
            required
            aria-describedby={errors.fundSlug ? `${formId}-fund-error` : undefined}
            className={[
              inputBase,
              errors.fundSlug ? "border-red-300" : "border-slate-200",
            ].join(" ")}
          >
            <option value="">Select a fund…</option>
            {FUNDS.map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.product}
              </option>
            ))}
          </select>
          {errors.fundSlug && (
            <p id={`${formId}-fund-error`} role="alert" className={errorBase}>
              {errors.fundSlug}
            </p>
          )}
        </div>

        {/* Date */}
        <div>
          <label htmlFor={`${formId}-date`} className={labelBase}>
            Date <span className="text-red-400" aria-hidden="true">*</span>
          </label>
          <input
            id={`${formId}-date`}
            type="date"
            value={values.date}
            onChange={set("date")}
            min={DATASET_START}
            max={DATASET_END}
            required
            aria-describedby={errors.date ? `${formId}-date-error` : undefined}
            className={[
              inputBase,
              errors.date ? "border-red-300" : "border-slate-200",
            ].join(" ")}
          />
          {errors.date && (
            <p id={`${formId}-date-error`} role="alert" className={errorBase}>
              {errors.date}
            </p>
          )}
        </div>


        <div>
          <label htmlFor={`${formId}-amount`} className={labelBase}>
            Amount (USD) <span className="text-red-400" aria-hidden="true">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none" aria-hidden="true">
              $
            </span>
            <input
              id={`${formId}-amount`}
              type="number"
              step="0.01"
              placeholder="e.g. 5000 or -3200.50"
              value={values.amountStr}
              onChange={set("amountStr")}
              required
              aria-describedby={[
                `${formId}-amount-hint`,
                errors.amountStr ? `${formId}-amount-error` : "",
              ].filter(Boolean).join(" ")}
              className={[
                inputBase,
                "pl-7",
                errors.amountStr ? "border-red-300" : "border-slate-200",
              ].join(" ")}
            />
          </div>
          <p id={`${formId}-amount-hint`} className="mt-1 text-[11px] text-slate-400">
            Use a negative number for a loss correction.
          </p>
          {errors.amountStr && (
            <p id={`${formId}-amount-error`} role="alert" className={errorBase}>
              {errors.amountStr}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${formId}-note`} className={labelBase}>
            Note{" "}
            <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <textarea
            id={`${formId}-note`}
            rows={2}
            placeholder="Reason for adjustment…"
            value={values.note}
            onChange={set("note")}
            maxLength={200}
            className={[inputBase, "border-slate-200 resize-none"].join(" ")}
          />
          <p className="mt-1 text-[11px] text-slate-400 text-right">
            {values.note.length}/200
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
          aria-busy={submitting}
        >
          {submitting ? "Recording…" : "Record Adjustment"}
        </button>

        {successMsg && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2.5 animate-fade-in"
          >
            <span className="text-emerald-500 text-sm shrink-0" aria-hidden="true">✓</span>
            <p className="text-xs text-emerald-700 font-medium">{successMsg}</p>
          </div>
        )}
      </form>
    </Card>
  )
}