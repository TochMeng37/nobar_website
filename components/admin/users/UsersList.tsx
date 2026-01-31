"use client"

import UserRow from "./UserRow"
import type { AdminUser } from "@/hook/useAdminUsers"

type UsersListLabels = {
  empty: string
  fallbackName: string
  online: string
  offline: string
  lastSeen: string
}

type UsersListProps = {
  users: AdminUser[]
  loading: boolean
  labels: UsersListLabels
  skeletonCount?: number
}

const getUserKey = (user: AdminUser, index: number) =>
  user.id || user.user_id || user.email || `user-${index}`

export default function UsersList({
  users,
  loading,
  labels,
  skeletonCount = 6,
}: UsersListProps) {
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

  if (users.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-200 px-4 py-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        {labels.empty}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {users.map((user, index) => (
        <UserRow
          key={getUserKey(user, index)}
          user={user}
          labels={{
            fallbackName: labels.fallbackName,
            online: labels.online,
            offline: labels.offline,
            lastSeen: labels.lastSeen,
          }}
        />
      ))}
    </div>
  )
}
