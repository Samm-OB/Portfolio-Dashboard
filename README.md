# Portfolio Analytics Dashboard

A portfolio analytics dashboard for an investment-operations team to explore daily fund performance across five funds — built as a full-day React engineering assessment.

---

## Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 16 (App Router) | File-based routing, `"use client"` boundary, static file serving from `/public` |
| Language | TypeScript (strict) | Catches shape mismatches early — especially important with nullable fields in the dataset |
| Styling | Tailwind CSS v3 + CSS custom properties | Utility-first for speed; CSS variables for design tokens shared across components |
| Charts | Recharts | Composable, well-typed, works well with React's rendering model |
| Typography | DM Sans + DM Mono | Clean professional sans; monospace for all numbers prevents layout shift as values update |
| Utilities | uuid, date-fns | uuid for adjustment IDs; date-fns for date math in filters |

---

## How to run

```bash
# 1. Clone the repo and install dependencies
npm install

# 2. Place the dataset in the public folder
#    (the file must be named exactly portfolio_dataset.json)
cp portfolio_dataset.json public/portfolio_dataset.json

# 3. Start the development server
npm run dev

# 4. Open in browser
http://localhost:3000
```

**Requirements:** Node.js 18+ and npm 9+

---

## What's been built

### Core (all complete)
- **Overview page** with four KPI cards — Total AUM, AUM in USD, Period Gain/Loss, Active Funds. All currency values formatted with `Intl.NumberFormat`.
- **Global filters** — currency toggle (USD ⇄ NGN), date range picker, fund selector. Every widget on the page stays in sync.
- **AUM trend chart** — Recharts line chart with a toggle between combined (one total line) and individual (one line per fund) view.
- **Data table** — text search across date and fund name, sorting on Date / Fund / AUM / Daily G/L (toggle ascending/descending), 15 rows per page with full pagination.
- **Loading, empty, and error states** wired to the real fetch lifecycle — skeleton placeholders while loading, empty state when filters return no results, error state with retry on fetch failure.
- **Custom hooks** — `useRawData` handles fetch and sanitization; `usePortfolioData` handles all derivation and aggregation.

### Extended (all complete)
- **Per-fund detail route** at `/fund/[slug]` with its own KPI cards and AUM chart. Reachable from the "View →" link on any table row, or directly by URL.
- **Manual adjustment form** — validated form to record a gain/loss correction for any fund and date. Updates the dashboard immediately without a page reload.
- **Filter persistence** — date range, currency, and fund selection all survive a page reload via localStorage.
- **Error boundaries** — each widget (chart, table, KPI cards) is independently wrapped so a failure in one doesn't unmount the rest of the page.

### Stretch (mostly complete)
- **`useMemo` / `useCallback`** used throughout `usePortfolioData` with documented rationale — see the hook for the full memoization chain.
- **Accessibility** — keyboard-navigable table headers with `aria-sort`, labelled form inputs, `role="alert"` on validation errors, `aria-current="page"` on pagination, `aria-label` on all icon buttons.
- **Responsive layout** — two-column KPI grid on mobile, four-column on desktop; filter bar stacks vertically on narrow viewports.
- **Performance plan for 10× data** — documented below.
- **Tests** — not included (ran out of time; pure functions are ready to test).

---

## Project structure

```
src/
├── app/
│   ├── page.tsx                    # Overview route "/"
│   ├── fund/[slug]/page.tsx        # Per-fund detail route
│   ├── layout.tsx                  # Root shell + nav + FilterProvider
│   └── globals.css                 # Design tokens, Tailwind base, animations
│
├── components/
│   ├── filters/
│   │   └── GlobalFilterBar.tsx     # Currency toggle, date range, fund selector
│   ├── chart/
│   │   └── AUMTrendChart.tsx       # Recharts LineChart, combined/individual toggle
│   ├── fund-detail/
│   │   └── FundTrendChart.tsx      # Single-fund chart for detail page
│   ├── forms/
│   │   └── AdjustmentForm.tsx      # Controlled, validated G/L correction form
│   ├── kpi/
│   │   └── KPICard.tsx             # Single metric card with trend indicator
│   ├── table/
│   │   ├── DataTable.tsx           # Orchestrator — search, sort, paginate
│   │   ├── SortableHeader.tsx      # Individual sortable <th>
│   │   ├── TableRow.tsx            # Single <tr> for a fund record
│   │   ├── TableToolbar.tsx        # Search input + record count
│   │   └── Pagination.tsx          # Page controls with ellipsis
│   └── ui/
│       ├── Card.tsx                # Surface container with variants
│       ├── EmptyState.tsx          # No-data / no-results / error states
│       ├── ErrorBoundary.tsx       # Widget + page level class components
│       └── LoadingSpinner.tsx      # Spinner, PageLoader, Skeleton
│
├── context/
│   └── FilterContext.tsx           # Global filter state + localStorage persistence
│
├── hooks/
│   ├── useRawData.ts               # Fetch once, sanitize, expose loading/error
│   └── usePortfolioData.ts         # Filter + aggregate via useMemo chain
│
├── lib/
│   ├── aggregations.ts             # Pure functions: filter, computeKPIs, buildChartSeries
│   ├── constants.ts                # Fund registry, colours, defaults, storage keys
│   ├── formatters.ts               # Intl.NumberFormat wrappers for currency/dates
│   └── sanitize.ts                 # Null coercion, date validation, sort
│
└── types/
    └── index.ts                    # All TypeScript types in one place
```

---

## Key decisions and tradeoffs

### 1. Derive everything, store almost nothing
Only two things live in React state: `rawRecords` (fetched once, never mutated) and `adjustments` (user-added corrections). Everything else — `filteredRecords`, `kpis`, `chartSeries` — is computed via a `useMemo` chain in `usePortfolioData`. The chain is ordered so each step depends only on its direct predecessor:

```
rawRecords + adjustments  →  withAdjustments
withAdjustments + dateRange  →  dateFiltered
dateFiltered + selectedFund  →  filteredRecords
filteredRecords + currency  →  kpis
dateFiltered + currency + fund  →  chartSeries
```

A currency-only change re-runs only the last two steps. This means filter changes are instant and there is no risk of stale derived state.

### 2. The sanitize pass runs once, before any component sees data
`sanitizeRecords()` runs inside `useRawData` on load. It fixes both known data quality issues in the dataset:
- A `null` on `daily_gl_usd` for Money Market Fund on 2025-01-16 → coerced to `0`, warning logged in development
- A `2025-03-27` record inserted between January 8 and January 9 entries → fixed by sorting the entire array by date

Downstream components receive clean data and never need to guard against nulls.

### 3. AUM is a snapshot, not a sum
`computeKPIs` takes the **latest record per fund** within the date range and sums those AUM values. Summing all records would produce a figure ~95× the real portfolio value. Daily gain/loss is the opposite — it is a flow, so all records in the range are summed correctly.

### 4. Filter state in Context + localStorage, not URL params
The brief asked for persistence across reloads, which localStorage handles cleanly. URL search params would give shareability (send a filtered view to a colleague) but require syncing two sources of truth. I chose the simpler path. The tradeoff is that filter state isn't reflected in the URL.

### 5. Two KPI shapes from one hook
`usePortfolioData` returns both `kpis` (scoped to the selected fund) and `overviewKpis` (always all funds, only date-filtered). The overview page uses `overviewKpis` for the KPI cards so selecting a single fund in the chart doesn't zero out the portfolio-wide AUM display. The detail page uses `kpis` for its own fund-specific cards.

### 6. Error boundaries around each widget independently
`<ErrorBoundary>` wraps the chart, table, and KPI section separately. A Recharts render error won't unmount the table. A bad record in the aggregation won't crash the chart. A page-level `<PageErrorBoundary>` in `layout.tsx` catches anything that escapes.

---

## What I'd do with more time

**1. URL-synced filters**
Replace localStorage with `useSearchParams` so every filtered view has a shareable URL. The current architecture makes this straightforward — the filter setters in `FilterContext` would just write to the URL instead of (or alongside) state. No other component would change.

**2. Tests**
The pure functions in `lib/aggregations.ts` and `lib/sanitize.ts` are the highest-value test targets — they have no React dependencies and cover all the interesting logic. I'd write Jest unit tests for `computeKPIs` (especially the AUM snapshot behaviour), `buildChartSeries`, and `sanitizeRecords` (the null coercion and out-of-order date cases). `DataTable` sort and search would be covered with React Testing Library.

**3. Performance for 10× data (~4,750 records)**
Three steps in order of impact:
- **Virtualise the table** with `react-window` — only render the rows visible on screen instead of all filtered rows in the DOM
- **Web Worker for sanitize + aggregate** — move `sanitizeRecords` and `computeKPIs` off the main thread so the initial parse doesn't block UI
- **Server-side filtering** — move the date range and fund filter to an API route that returns only the records needed, so the browser never downloads the full dataset

**4. SWR or React Query**
Swap the raw `fetch` in `useRawData` for a data-fetching library to get background revalidation, proper cache invalidation, and request deduplication if the data source becomes dynamic.

**5. Refactor `usePortfolioData` input**
Currently takes `{ rawRecords, filters, adjustments, fxRate }` as separate props. A cleaner API would be a single context object so callers don't need to destructure and re-pass each piece.

---

## Data quality notes

The dataset contains two intentional issues, both handled in `src/lib/sanitize.ts`:

| Issue | Record | Fix |
|---|---|---|
| `null` daily_gl_usd | Money Market Fund, 2025-01-16 | Coerced to `0`. Warning logged in development. |
| Out-of-order date | 2025-03-27 appears between 2025-01-08 and 2025-01-09 | Fixed by sorting all records by date on load. |