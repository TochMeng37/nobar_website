"use client"

import { useCallback, useEffect, useState } from "react"
import { supabase } from "@/lib/supabase/client"

export type Team = {
  id?: string | number | null
  name?: string | null
  slug?: string | null
  league_id?: string | number | null
}

export type UseAdminTeamsOptions = {
  autoLoad?: boolean
  cacheTimeMs?: number
  revalidateOnMount?: boolean
}

const DEFAULT_CACHE_MS = 5 * 60 * 1000
const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8781").replace(/\/+$/, "")
const TEAMS_ENDPOINT = `${API_BASE}/v1/admin/teams`
const CACHE_KEY = "admin-teams-cache"

const teamsCache: { data: Team[] | null; fetchedAt: number } = {
  data: null,
  fetchedAt: 0,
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
    const parsed = JSON.parse(raw) as { data?: Team[]; fetchedAt?: number }
    if (!Array.isArray(parsed.data) || typeof parsed.fetchedAt !== "number") return null
    if (Date.now() - parsed.fetchedAt > cacheTimeMs) return null
    return parsed
  } catch {
    return null
  }
}

const writeCache = (data: Team[]) => {
  teamsCache.data = data
  teamsCache.fetchedAt = Date.now()
  if (typeof window === "undefined") return
  try {
    window.sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ data, fetchedAt: teamsCache.fetchedAt })
    )
  } catch {}
}

const getErrorMessage = async (res: Response) => {
  try {
    const data = await res.json()
    if (typeof data?.error === "string") return data.error
    if (typeof data?.message === "string") return data.message
  } catch {}
  return res.statusText || "Request failed"
}

export function useAdminTeams(options: UseAdminTeamsOptions = {}) {
  const {
    autoLoad = true,
    cacheTimeMs = DEFAULT_CACHE_MS,
    revalidateOnMount = false,
  } = options
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(autoLoad)
  const [error, setError] = useState<string | null>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  const loadTeams = useCallback(
    async ({ showLoading = true }: { showLoading?: boolean } = {}) => {
      if (showLoading) setLoading(true)
      setError(null)

      const token = await getAccessToken()
      if (!token) {
        setError("Missing access token")
        setLoading(false)
        return
      }

      try {
        const res = await fetch(TEAMS_ENDPOINT, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!res.ok) {
          const message = await getErrorMessage(res)
          throw new Error(message)
        }

        const json = await res.json().catch(() => null)
        const items = Array.isArray(json?.data) ? json.data : []
        writeCache(items)
        setTeams(items)
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load teams"
        setError(message)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  useEffect(() => {
    if (!autoLoad || !hydrated) return
    const memoryOk =
      teamsCache.data && Date.now() - teamsCache.fetchedAt < cacheTimeMs
    const storageOk = readCache(cacheTimeMs)
    if (memoryOk || storageOk) {
      const cached = (memoryOk && teamsCache.data) || storageOk?.data || []
      setTeams(cached)
      setLoading(false)
      if (revalidateOnMount) {
        loadTeams({ showLoading: false })
      }
      return
    }
    loadTeams()
  }, [autoLoad, cacheTimeMs, hydrated, loadTeams, revalidateOnMount])

  return {
    teams,
    loading,
    error,
    reload: () => loadTeams({ showLoading: true }),
  }
}
