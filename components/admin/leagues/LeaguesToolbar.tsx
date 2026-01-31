"use client"

import { Search } from "lucide-react"

type Totals = {
  total: number
  active: number
  visible: number
}

type LeaguesToolbarProps = {
  query: string
  onQueryChange: (value: string) => void
  totals: Totals
  labels: {
    search: string
    total: string
    active: string
    visible: string
  }
}

export default function LeaguesToolbar({
  query,
  onQueryChange,
  totals,
  labels,
}: LeaguesToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm">
        <label htmlFor="league-search" className="sr-only">
          {labels.search}
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          id="league-search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={`${labels.search}...`}
          className="w-full rounded-full border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm outline-none ring-0 placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-950/60"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
        <span className="rounded-full border lexend-400 border-zinc-200 bg-white px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-900">
          {labels.total}: {totals.total}
        </span>
        <span className="rounded-full border lexend-400 border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-900/30 dark:text-emerald-200">
          {labels.active}: {totals.active}
        </span>
        <span className="rounded-full border lexend-400 border-sky-200 bg-sky-50 px-2.5 py-1 text-sky-700 dark:border-sky-900/60 dark:bg-sky-900/30 dark:text-sky-200">
          {labels.visible}: {totals.visible}
        </span>
      </div>
    </div>
  )
}
