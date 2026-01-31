"use client"

import { useLanguage } from "@/hook/useLanguage"
import { useAdminUsers } from "@/hook/useAdminUsers"
import UsersHeader from "@/components/admin/users/UsersHeader"
import UsersToolbar from "@/components/admin/users/UsersToolbar"
import UsersList from "@/components/admin/users/UsersList"
import LeaguesErrorBanner from "@/components/admin/leagues/LeaguesErrorBanner"

type Badge = {
  label: string
  value: number
  variant?: "neutral" | "emerald" | "sky" | "amber"
}

export default function AdminUsersPage() {
  const t = useLanguage((state) => state.t)
  const { filteredUsers, totals, loading, error, query, setQuery, reload } = useAdminUsers()

  const badges: Badge[] = [
    { label: t("adminUsersTotal"), value: totals.total, variant: "neutral" },
  ]

  if (totals.admins != null) {
    badges.push({
      label: t("adminUsersAdmins"),
      value: totals.admins,
      variant: "emerald",
    })
  }

  if (totals.online != null) {
    badges.push({
      label: t("adminUsersOnline"),
      value: totals.online,
      variant: "sky",
    })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 p-6">
      <UsersHeader
        title={t("adminNavAuthUsers")}
        subtitle={t("adminUsersSubtitle")}
      />

      <UsersToolbar
        query={query}
        onQueryChange={setQuery}
        searchLabel={t("search")}
        badges={badges}
      />

      {error && (
        <LeaguesErrorBanner
          message={t("adminUsersError")}
          details={error.message}
          retryLabel={t("adminUsersRetry")}
          onRetry={reload}
        />
      )}

      <UsersList
        users={filteredUsers}
        loading={loading}
        labels={{
          empty: t("adminUsersEmpty"),
          fallbackName: t("adminUsersFallbackName"),
          online: t("adminUsersStatusOnline"),
          offline: t("adminUsersStatusOffline"),
          lastSeen: t("adminUsersLastSeen"),
        }}
      />
    </div>
  )
}
