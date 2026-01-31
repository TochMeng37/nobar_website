"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { cls } from "@/components/admin/utils"

type LeaguesPaginationLabels = {
  showing: string
  of: string
  page: string
  rows: string
  previous: string
  next: string
}

type LeaguesPaginationProps = {
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  labels: LeaguesPaginationLabels
  pageSizes?: number[]
}

const buildPageItems = (
  currentPage: number,
  totalPages: number
): Array<number | "dots"> => {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages = new Set<number>()
  pages.add(1)
  pages.add(totalPages)
  for (let page = currentPage - 1; page <= currentPage + 1; page += 1) {
    if (page > 1 && page < totalPages) pages.add(page)
  }

  const sorted = Array.from(pages).sort((a, b) => a - b)
  const items: Array<number | "dots"> = []
  sorted.forEach((page, index) => {
    const previous = sorted[index - 1]
    if (previous && page - previous > 1) items.push("dots")
    items.push(page)
  })
  return items
}

export default function LeaguesPagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  labels,
  pageSizes = [10, 20, 50],
}: LeaguesPaginationProps) {
  if (totalItems === 0) return null

  const start = (currentPage - 1) * pageSize + 1
  const end = Math.min(currentPage * pageSize, totalItems)
  const pageItems = buildPageItems(currentPage, totalPages)

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-200/60 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-xs text-zinc-500 lexend-400 dark:text-zinc-400">
        {labels.showing} {start}-{end} {labels.of} {totalItems}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="leagues-page-size" className="text-xs text-zinc-500">
          {labels.rows}
        </label>
        <select
          id="leagues-page-size"
          value={pageSize}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
          className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200"
        >
          {pageSizes.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className={cls(
              "inline-flex items-center justify-center rounded-full border border-zinc-200 p-2 text-zinc-600 transition dark:border-zinc-800 dark:text-zinc-200",
              currentPage <= 1 && "opacity-50 cursor-not-allowed"
            )}
            aria-label={labels.previous}
            title={labels.previous}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {pageItems.map((item, index) =>
            item === "dots" ? (
              <span key={`dots-${index}`} className="px-2 text-xs text-zinc-400">
                ...
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                className={cls(
                  "min-w-[2.25rem] rounded-full border px-2.5 py-1 text-xs font-semibold transition",
                  item === currentPage
                    ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-900/30 dark:text-blue-200"
                    : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-200 dark:hover:bg-zinc-900"
                )}
                aria-current={item === currentPage ? "page" : undefined}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className={cls(
              "inline-flex items-center justify-center rounded-full border border-zinc-200 p-2 text-zinc-600 transition dark:border-zinc-800 dark:text-zinc-200",
              currentPage >= totalPages && "opacity-50 cursor-not-allowed"
            )}
            aria-label={labels.next}
            title={labels.next}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <span className="text-xs text-zinc-500 lexend-400 dark:text-zinc-400">
          {labels.page} {currentPage} {labels.of} {totalPages}
        </span>
      </div>
    </div>
  )
}
