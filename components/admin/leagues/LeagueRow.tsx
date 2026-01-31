"use client"

import type { ComponentType } from "react"
import { CheckCircle2, Eye, EyeOff, XCircle } from "lucide-react"
import { cls } from "@/components/admin/utils"
import type { League, PendingMap } from "@/hook/useAdminLeagues"

type LeagueRowProps = {
  league: League
  pending: PendingMap
  onToggle: (league: League, field: "active" | "visible", nextValue: boolean) => void
  labels: {
    active: string
    visible: string
    fallbackName: string
  }
}

type IconType = ComponentType<{ className?: string }>

type TogglePillProps = {
  active: boolean
  pending?: boolean
  label: string
  onClick: () => void
  activeIcon: IconType
  inactiveIcon: IconType
  activeClassName: string
  inactiveClassName: string
}

const TogglePill = ({
  active,
  pending = false,
  label,
  onClick,
  activeIcon: ActiveIcon,
  inactiveIcon: InactiveIcon,
  activeClassName,
  inactiveClassName,
}: TogglePillProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className={cls(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition",
        active ? activeClassName : inactiveClassName,
        pending && "opacity-60 cursor-wait"
      )}
      aria-pressed={active}
    >
      {active ? (
        <ActiveIcon className="h-4 w-4" />
      ) : (
        <InactiveIcon className="h-4 w-4" />
      )}
      {label}
    </button>
  )
}

export default function LeagueRow({
  league,
  pending,
  onToggle,
  labels,
}: LeagueRowProps) {
  const leagueId = Number(league.id)
  const isActive = Boolean(league.is_active)
  const isVisible = Boolean(league.is_visible)
  const activePending = pending[`${leagueId}:active`]
  const visiblePending = pending[`${leagueId}:visible`]

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-200/60 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
          {league.logo ? (
            <img
              src={league.logo}
              alt={league.name ?? "League logo"}
              className="h-8 w-8 object-contain"
              loading="lazy"
            />
          ) : (
            <span className="text-xs font-semibold text-zinc-500">LC</span>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-semibold lexend-400">
              {league.name ?? labels.fallbackName}
            </span>
            {league.country && (
              <span className="rounded-full lexend-400 bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {league.country}
              </span>
            )}
            {league.type && (
              <span className="rounded-full lexend-400 border border-zinc-200 px-2 py-0.5 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                {league.type}
              </span>
            )}
            {league.season && (
              <span className="rounded-full border lexend-400 border-zinc-200 px-2 py-0.5 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                {league.season}
              </span>
            )}
          </div>
          <div className="mt-1 text-xs text-zinc-500 lexend-400 dark:text-zinc-400">
            ID {league.api_league_id ?? league.id}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <TogglePill
          active={isActive}
          pending={activePending}
          label={labels.active}
          onClick={() => onToggle(league, "active", !isActive)}
          activeIcon={CheckCircle2}
          inactiveIcon={XCircle}
          activeClassName="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-900/30 dark:text-emerald-200"
          inactiveClassName="border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300"
        />

        <TogglePill
          active={isVisible}
          pending={visiblePending}
          label={labels.visible}
          onClick={() => onToggle(league, "visible", !isVisible)}
          activeIcon={Eye}
          inactiveIcon={EyeOff}
          activeClassName="border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-900/30 dark:text-sky-200"
          inactiveClassName="border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300"
        />
      </div>
    </div>
  )
}
