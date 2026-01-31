"use client"

type LeaguesErrorBannerProps = {
  message: string
  details?: string
  retryLabel: string
  onRetry: () => void
}

export default function LeaguesErrorBanner({
  message,
  details,
  retryLabel,
  onRetry,
}: LeaguesErrorBannerProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-900/30 dark:text-rose-200">
      <div className="flex flex-col gap-1">
        <span className="lexend-400">{message}</span>
        {details && (
          <span className="text-xs text-rose-600 dark:text-rose-200/80">
            {details}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-full border border-rose-300 px-3 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-700 dark:text-rose-100 dark:hover:bg-rose-900/40"
      >
        {retryLabel}
      </button>
    </div>
  )
}
