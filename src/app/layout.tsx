"use client"

import { type ReactNode, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { FilterProvider } from "@/context/FilterContext"
import { PageErrorBoundary } from "@/components/ui/ErrorBoundary"
import "./globals.css"

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Portfolio Analytics</title>
        <meta
          name="description"
          content="Daily fund performance dashboard for investment operations"
        />
      </head>
      <body className="bg-[var(--color-surface-page)] text-[var(--color-text-primary)] antialiased">
        <PageErrorBoundary>
          <FilterProvider>
            <AppShell>{children}</AppShell>
          </FilterProvider>
        </PageErrorBoundary>
      </body>
    </html>
  )
}


function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopNav />
      <main className="flex-1 page-container py-6 md:py-8">
        {children}
      </main>
      <footer className="border-t border-slate-100 py-4">
        <div className="page-container">
          <p className="text-xs text-slate-400 text-center">
            Portfolio Analytics Dashboard — React Assessment
          </p>
        </div>
      </footer>
    </div>
  )
}

function TopNav() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const isOverview = pathname === "/"
  const isFundDetail = pathname?.startsWith("/fund/")

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="page-container">
        <div className="flex h-14 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white text-xs font-bold shadow-sm">
              PA
            </div>
            <span className="hidden sm:block text-sm font-semibold text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors">
              Portfolio Analytics
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            <NavLink href="/" active={isOverview}>Overview</NavLink>
            {isFundDetail && (
              <span className="px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg" aria-current="page">
                Fund Detail
              </span>
            )}
          </nav>

          <button
            className="md:hidden p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <nav className="md:hidden pb-3 flex flex-col gap-1" aria-label="Mobile navigation">
            <NavLink href="/" active={isOverview} onClick={() => setMobileOpen(false)}>
              Overview
            </NavLink>
          </nav>
        )}
      </div>
    </header>
  )
}

type NavLinkProps = { href: string; active: boolean; children: ReactNode; onClick?: () => void }

function NavLink({ href, active, children, onClick }: NavLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={[
        "px-3 py-1.5 text-sm font-medium rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
        active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100",
      ].join(" ")}
    >
      {children}
    </Link>
  )
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className={className} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className={className} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
  )
}