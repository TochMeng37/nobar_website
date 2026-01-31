"use client"

import { useCallback, useMemo, useState } from "react"

import { supabase } from "@/lib/supabase/client"
import type { AdminArticleDetail } from "@/types/article"

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8781").replace(/\/+$/, "")

const formatDatetimeLocal = (value?: string | null) => {
  if (!value) return ""
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ""
  const offsetMs = parsed.getTimezoneOffset() * 60 * 1000
  return new Date(parsed.getTime() - offsetMs).toISOString().slice(0, 16)
}

const getAccessToken = async () => {
  const { data } = await supabase.auth.getSession()
  return data?.session?.access_token ?? null
}

type Props = {
  articleId: string
  locale: string
  initialStatus: string
  initialPublishedAt?: string | null
}

export function ArticleDetailActions({ articleId, locale, initialStatus, initialPublishedAt }: Props) {
  const [status, setStatus] = useState(initialStatus)
  const [publishedAt, setPublishedAt] = useState(() => formatDatetimeLocal(initialPublishedAt))
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const submitUpdate = useCallback(
    async (payload: Record<string, unknown>, successMessage: string) => {
      setPending(true)
      setError(null)
      setMessage(null)

      try {
        const token = await getAccessToken()
        if (!token) {
          throw new Error("Missing access token")
        }

        const response = await fetch(`${API_BASE}/articles/${articleId}?lang=${locale}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        })

        const body = (await response.json().catch(() => null)) as
          | { success?: boolean; data?: AdminArticleDetail | null; message?: string }
          | null

        if (!response.ok) {
          throw new Error(body?.message || "Unable to update article")
        }

        const updated = body?.data ?? null
        if (updated?.status) {
          setStatus(updated.status)
        }
        setPublishedAt(formatDatetimeLocal(updated?.published_at ?? null))
        setMessage(successMessage)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to update article")
      } finally {
        setPending(false)
      }
    },
    [articleId, locale]
  )

  const updatePublishedAt = useCallback(() => {
    setMessage(null)
    setError(null)

    if (!publishedAt) {
      setError("Please pick a publish date and time")
      return
    }

    const parsed = new Date(publishedAt)
    if (Number.isNaN(parsed.getTime())) {
      setError("The selected date is invalid")
      return
    }

    submitUpdate({ published_at: parsed.toISOString() }, "Publish date saved")
  }, [publishedAt, submitUpdate])

  const updateStatus = useCallback(
    (nextStatus: string) => {
      setMessage(null)
      setError(null)
      submitUpdate({ status: nextStatus }, `Status set to ${nextStatus}`)
    },
    [submitUpdate]
  )

  const statusLabel = useMemo(() => status?.toUpperCase() ?? "UNKNOWN", [status])

  return (
    <section className="rounded-md border border-border bg-card shadow-sm">
      <div className="space-y-4 px-6 py-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Actions</p>
            <p className="text-lg font-semibold text-foreground">Update publish state</p>
          </div>
          <div className="rounded-full border border-border bg-muted/40 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            {statusLabel}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[2fr,1fr]">
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              Published at
            </label>
            <input
              className="mt-2 w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm text-foreground focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
              type="datetime-local"
              value={publishedAt}
              onChange={(event) => setPublishedAt(event.target.value)}
            />
            <p className="text-xs text-muted-foreground">Local time; seconds are ignored</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={updatePublishedAt}
              className="flex-1 rounded-full border border-emerald-500/60 px-3 py-1 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-50 disabled:pointer-events-none disabled:opacity-60"
            >
              Save date
            </button>
            <button
              type="button"
              disabled={pending || status === "published"}
              onClick={() => updateStatus("published")}
              className="flex-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:pointer-events-none disabled:opacity-60"
            >
              Set Published
            </button>
            <button
              type="button"
              disabled={pending || status === "draft"}
              onClick={() => updateStatus("draft")}
              className="flex-1 rounded-full border border-destructive px-3 py-1 text-xs font-semibold text-destructive transition hover:bg-destructive/10 disabled:pointer-events-none disabled:opacity-60"
            >
              Set Draft
            </button>
          </div>
        </div>

        {(message || error) && (
          <p className={`text-sm ${error ? "text-destructive" : "text-emerald-600"}`}>
            {error ?? message}
          </p>
        )}
      </div>
    </section>
  )
}
