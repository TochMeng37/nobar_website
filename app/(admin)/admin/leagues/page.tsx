"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useLanguage } from "@/hook/useLanguage"
import { useAdminLeagues } from "@/hook/useAdminLeagues"
import LeaguesHeader from "@/components/admin/leagues/LeaguesHeader"
import LeaguesToolbar from "@/components/admin/leagues/LeaguesToolbar"
import LeaguesErrorBanner from "@/components/admin/leagues/LeaguesErrorBanner"
import LeaguesList from "@/components/admin/leagues/LeaguesList"
import LeaguesPagination from "@/components/admin/leagues/LeaguesPagination"

export default function AdminLeaguesPage() {
  const t = useLanguage((state) => state.t)
  const {
    filteredLeagues,
    totals,
    loading,
    error,
    query,
    setQuery,
    pending,
    reload,
    updateLeagueFlag,
  } = useAdminLeagues()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const totalItems = filteredLeagues.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const paginatedLeagues = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredLeagues.slice(start, start + pageSize)
  }, [filteredLeagues, page, pageSize])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const handleQueryChange = useCallback(
    (value: string) => {
      setQuery(value)
      setPage(1)
    },
    [setQuery]
  )

  const handlePageChange = useCallback(
    (nextPage: number) => {
      const safePage = Math.min(Math.max(nextPage, 1), totalPages)
      setPage(safePage)
    },
    [totalPages]
  )

  const handlePageSizeChange = useCallback((nextSize: number) => {
    if (!Number.isFinite(nextSize) || nextSize <= 0) return
    setPageSize(nextSize)
    setPage(1)
  }, [])

  const bannerMessage =
    error?.action === "update" ? error.message : t("adminLeaguesError")
  const bannerDetails = error?.action === "load" ? error.message : undefined

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 p-6">
      <LeaguesHeader
        title={t("sectionLeagues")}
        subtitle={t("ManageLeaguesWord")}
      />

      <LeaguesToolbar
        query={query}
        onQueryChange={handleQueryChange}
        totals={totals}
        labels={{
          search: t("search"),
          total: t("total"),
          active: t("active"),
          visible: t("visible"),
        }}
      />

      {error && (
        <LeaguesErrorBanner
          message={bannerMessage}
          details={bannerDetails}
          retryLabel={t("adminLeaguesRetry")}
          onRetry={reload}
        />
      )}

      <LeaguesList
        leagues={paginatedLeagues}
        loading={loading}
        emptyLabel={t("adminLeaguesEmpty")}
        pending={pending}
        onToggle={updateLeagueFlag}
        labels={{
          active: t("adminLeaguesActive"),
          visible: t("adminLeaguesVisible"),
          fallbackName: t("sectionLeagues"),
        }}
      />

      {!loading && (
        <LeaguesPagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          labels={{
            showing: t("adminPaginationShowing"),
            of: t("adminPaginationOf"),
            page: t("adminPaginationPage"),
            rows: t("adminPaginationRows"),
            previous: t("adminPaginationPrevious"),
            next: t("adminPaginationNext"),
          }}
        />
      )}
    </div>
  )
}
