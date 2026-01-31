"use client"

import { Search } from "lucide-react"

type Badge = {
  label: string
  value: number
  variant?: "neutral" | "emerald" | "sky" | "amber"
}

type UsersToolbarProps = {
  query: string
  onQueryChange: (value: string) => void
  searchLabel: string
  badges: Badge[]
}

const badgeClasses: Record<NonNullable<Badge["variant"]>, string> = {
  neutral: "border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300",
  emerald:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-900/30 dark:text-emerald-200",
  sky: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-900/30 dark:text-sky-200",
  amber:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-900/30 dark:text-amber-200",
}

export default function UsersToolbar({
  query,
  onQueryChange,
  searchLabel,
  badges,
}: UsersToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm">
        <label htmlFor="user-search" className="sr-only">
          {searchLabel}
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          id="user-search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={`${searchLabel}...`}
          className="w-full rounded-full border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm outline-none ring-0 placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-950/60"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
        {badges.map((badge, index) => (
          <span
            key={`${badge.label}-${index}`}
            className={`rounded-full border px-2.5 py-1 ${badgeClasses[badge.variant ?? "neutral"]}`}
          >
            {badge.label}: {badge.value}
          </span>
        ))}
      </div>
    </div>
  )
}
