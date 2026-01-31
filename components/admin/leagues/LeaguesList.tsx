"use client"

import LeagueRow from "./LeagueRow"
import type { League, PendingMap } from "@/hook/useAdminLeagues"

type LeaguesListProps = {
  leagues: League[]
  loading: boolean
  emptyLabel: string
  pending: PendingMap
  onToggle: (league: League, field: "active" | "visible", nextValue: boolean) => void
  labels: {
    active: string
    visible: string
    fallbackName: string
  }
  skeletonCount?: number
}

export default function LeaguesList({
  leagues,
  loading,
  emptyLabel,
  pending,
  onToggle,
  labels,
  skeletonCount = 6,
}: LeaguesListProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <div
            key={`loading-${index}`}
            className="h-20 rounded-xl border border-zinc-200/60 bg-zinc-100/70 animate-pulse dark:border-zinc-800 dark:bg-zinc-900/60"
          />
        ))}
      </div>
    )
  }

  if (leagues.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-200 px-4 py-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        {emptyLabel}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {leagues.map((league) => (
        <LeagueRow
          key={league.id}
          league={league}
          pending={pending}
          onToggle={onToggle}
          labels={labels}
        />
      ))}
    </div>
  )
}
