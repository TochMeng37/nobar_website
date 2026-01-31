"use client"

import UserAvatar from "./UserAvatar"
import type { AdminUser } from "@/hook/useAdminUsers"
import { timeAgo } from "@/components/admin/utils"

type UserRowLabels = {
  fallbackName: string
  online: string
  offline: string
  lastSeen: string
}

type UserRowProps = {
  user: AdminUser
  labels: UserRowLabels
}

const ONLINE_WINDOW_MS = 5 * 60 * 1000

const getDisplayName = (user: AdminUser, fallback: string) => {
  const name = user.full_name || user.display_name || ""
  if (name.trim()) return name.trim()
  if (user.email) return user.email.split("@")[0]
  return fallback
}

const formatRole = (role?: string | null) => {
  if (!role) return ""
  return `${role.charAt(0).toUpperCase()}${role.slice(1)}`
}

export default function UserRow({ user, labels }: UserRowProps) {
  const displayName = getDisplayName(user, labels.fallbackName)
  const lastSeenAt = user.last_seen_at ? new Date(user.last_seen_at) : null
  const lastSeenValid =
    lastSeenAt && Number.isFinite(lastSeenAt.getTime()) ? lastSeenAt : null
  const lastSeen = lastSeenValid ? timeAgo(lastSeenValid) : null
  const hasOnlineFlag = typeof user.is_online === "boolean"
  const hasLastSeen = Boolean(lastSeenValid)
  const onlineFromLastSeen = hasLastSeen
    ? Date.now() - lastSeenValid!.getTime() <= ONLINE_WINDOW_MS
    : null
  const showStatus = hasOnlineFlag || onlineFromLastSeen !== null
  const isOnline = hasOnlineFlag ? Boolean(user.is_online) : Boolean(onlineFromLastSeen)
  const roleLabel = formatRole(user.role)

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-200/60 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <UserAvatar name={displayName} src={user.avatar_url} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-semibold lexend-400">
              {displayName}
            </span>
            {roleLabel && (
              <span className="rounded-full border  border-zinc-200 px-2 py-0.5 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400 lexend-400">
                {roleLabel}
              </span>
            )}
          </div>
          {user.email && (
            <div className="mt-1 lexend-400 truncate text-xs text-zinc-500 dark:text-zinc-400">
              {user.email}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        {showStatus ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-2.5 py-1 dark:border-zinc-800">
            <span
              className={`h-2 w-2 rounded-full ${isOnline ? "bg-emerald-500" : "bg-zinc-400"}`}
            />
            {isOnline ? labels.online : labels.offline}
          </span>
        ) : lastSeen ? (
          <span className="rounded-full border border-zinc-200 px-2.5 py-1 dark:border-zinc-800">
            {labels.lastSeen} {lastSeen}
          </span>
        ) : null}
      </div>
    </div>
  )
}
