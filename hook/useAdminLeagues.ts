"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { supabase } from "@/lib/supabase/client"

export type League = {
  id: number | string
  api_league_id?: number | null
  name?: string | null
  logo?: string | null
  country?: string | null
  type?: string | null
  season?: number | null
  is_active?: boolean | null
  is_visible?: boolean | null
}

export type PendingMap = Record<string, boolean>

export type LeagueError = {
  message: string
  action: "load" | "update"
}

type UseAdminLeaguesOptions = {
  autoLoad?: boolean
  initialQuery?: string
  cacheTimeMs?: number
  revalidateOnMount?: boolean
}

const DEFAULT_CACHE_MS = 5 * 60 * 1000
const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8781").replace(/\/+$/, "")
const LEAGUES_ENDPOINT = `${API_BASE}/v1/admin/leagues`
const CACHE_KEY = "admin-leagues-cache"

const leaguesCache: { data: League[] | null; fetchedAt: number } = {
  data: null,
  fetchedAt: 0,
}

const getErrorMessage = async (res: Response) => {
  try {
    const data = await res.json()
    if (typeof data?.error === "string") return data.error
    if (typeof data?.message === "string") return data.message
  } catch {}
  return res.statusText || "Request failed"
}

const getAccessToken = async () => {
  const { data } = await supabase.auth.getSession()
  return data?.session?.access_token ?? null
}

const readCache = (cacheTimeMs: number) => {
  if (typeof window === "undefined") return null
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { data?: League[]; fetchedAt?: number }
    if (!Array.isArray(parsed.data) || typeof parsed.fetchedAt !== "number") return null
    if (Date.now() - parsed.fetchedAt > cacheTimeMs) return null
    return parsed
  } catch {
    return null
  }
}

const writeCache = (data: League[]) => {
  leaguesCache.data = data
  leaguesCache.fetchedAt = Date.now()
  if (typeof window === "undefined") return
  try {
    window.sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ data, fetchedAt: leaguesCache.fetchedAt })
    )
  } catch {}
}

export function useAdminLeagues(options: UseAdminLeaguesOptions = {}) {
  const {
    autoLoad = true,
    initialQuery = "",
    cacheTimeMs = DEFAULT_CACHE_MS,
    revalidateOnMount = false,
  } = options
  const [leagues, setLeagues] = useState<League[]>([])
  const [loading, setLoading] = useState(autoLoad)
  const [error, setError] = useState<LeagueError | null>(null)
  const [query, setQuery] = useState(initialQuery)
  const [pending, setPending] = useState<PendingMap>({})
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  const loadLeagues = useCallback(
    async ({ showLoading = true }: { showLoading?: boolean } = {}) => {
      if (showLoading) setLoading(true)
      setError(null)

      const token = await getAccessToken()
      if (!token) {
        setError({ action: "load", message: "Missing access token" })
        setLoading(false)
        return
      }

      try {
        const res = await fetch(LEAGUES_ENDPOINT, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const json = await res.json().catch(() => null)

        if (!res.ok) {
          const message =
            (typeof json?.error === "string" && json.error) ||
            (typeof json?.message === "string" && json.message) ||
            res.statusText ||
            "Failed to load leagues"
          throw new Error(message)
        }

        const items = Array.isArray(json?.data) ? json.data : []
        writeCache(items)
        setLeagues(items)
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load leagues"
        setError({ action: "load", message })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  useEffect(() => {
    if (!autoLoad || !hydrated) return
    const memoryOk =
      leaguesCache.data && Date.now() - leaguesCache.fetchedAt < cacheTimeMs
    const storageOk = readCache(cacheTimeMs)
    if (memoryOk || storageOk) {
      const cached = (memoryOk && leaguesCache.data) || storageOk?.data || []
      setLeagues(cached)
      setLoading(false)
      if (revalidateOnMount) {
        loadLeagues({ showLoading: false })
      }
      return
    }
    loadLeagues()
  }, [autoLoad, cacheTimeMs, loadLeagues, revalidateOnMount, hydrated])

  const filteredLeagues = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return leagues
    return leagues.filter((league) => {
      const haystack = [
        league.name,
        league.country,
        league.type,
        league.api_league_id != null ? String(league.api_league_id) : "",
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [leagues, query])

  const totals = useMemo(() => {
    const active = leagues.filter((item) => item.is_active).length
    const visible = leagues.filter((item) => item.is_visible).length
    return { total: leagues.length, active, visible }
  }, [leagues])

  const updateLeagueFlag = useCallback(
    async (league: League, field: "active" | "visible", nextValue: boolean) => {
      const leagueId = Number(league.id)
      if (!Number.isFinite(leagueId)) {
        setError({ action: "update", message: "Invalid league id" })
        return
      }

      const fieldKey = field === "active" ? "is_active" : "is_visible"
      const pendingKey = `${leagueId}:${field}`
      const previousValue = Boolean(league[fieldKey])

      setPending((prev) => ({ ...prev, [pendingKey]: true }))
      setLeagues((prev) =>
        prev.map((item) =>
          item.id === league.id ? { ...item, [fieldKey]: nextValue } : item
        )
      )

      const token = await getAccessToken()
      if (!token) {
        setError({ action: "update", message: "Missing access token" })
        setLeagues((prev) =>
          prev.map((item) =>
            item.id === league.id ? { ...item, [fieldKey]: previousValue } : item
          )
        )
        setPending((prev) => ({ ...prev, [pendingKey]: false }))
        return
      }

      try {
        const res = await fetch(`${LEAGUES_ENDPOINT}/${leagueId}/${field}`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ [fieldKey]: nextValue }),
        })

        if (!res.ok) {
          const message = await getErrorMessage(res)
          throw new Error(message)
        }

        setError(null)
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to update league"
        setError({ action: "update", message })
        setLeagues((prev) =>
          prev.map((item) =>
            item.id === league.id ? { ...item, [fieldKey]: previousValue } : item
          )
        )
      } finally {
        setPending((prev) => ({ ...prev, [pendingKey]: false }))
      }
    },
    []
  )

  return {
    leagues,
    filteredLeagues,
    loading,
    error,
    query,
    setQuery,
    totals,
    pending,
    reload: () => loadLeagues({ showLoading: true }),
    updateLeagueFlag,
  }
}
