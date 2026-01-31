"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { supabase } from "@/lib/supabase/client"

export type AdminUser = {
  id?: string | null
  user_id?: string | null
  email?: string | null
  full_name?: string | null
  display_name?: string | null
  avatar_url?: string | null
  role?: string | null
  is_online?: boolean | null
  last_seen_at?: string | null
  created_at?: string | null
}

export type AdminUsersError = {
  message: string
  action: "load"
}

type UseAdminUsersOptions = {
  autoLoad?: boolean
  initialQuery?: string
  cacheTimeMs?: number
  revalidateOnMount?: boolean
}

const DEFAULT_CACHE_MS = 5 * 60 * 1000

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8781").replace(/\/+$/, "")
const USERS_ENDPOINT = `${API_BASE}/v1/admin/users`
const CACHE_KEY = "admin-users-cache"

const usersCache: { data: AdminUser[] | null; fetchedAt: number } = {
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
    const parsed = JSON.parse(raw) as { data?: AdminUser[]; fetchedAt?: number }
    if (!Array.isArray(parsed.data) || typeof parsed.fetchedAt !== "number") return null
    if (Date.now() - parsed.fetchedAt > cacheTimeMs) return null
    return parsed
  } catch {
    return null
  }
}

const writeCache = (data: AdminUser[]) => {
  usersCache.data = data
  usersCache.fetchedAt = Date.now()
  if (typeof window === "undefined") return
  try {
    window.sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ data, fetchedAt: usersCache.fetchedAt })
    )
  } catch {}
}

export function useAdminUsers(options: UseAdminUsersOptions = {}) {
  const {
    autoLoad = true,
    initialQuery = "",
    cacheTimeMs = DEFAULT_CACHE_MS,
    revalidateOnMount = false,
  } = options
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(autoLoad)
  const [error, setError] = useState<AdminUsersError | null>(null)
  const [query, setQuery] = useState(initialQuery)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  const loadUsers = useCallback(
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
        const res = await fetch(USERS_ENDPOINT, {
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
        setUsers(items)
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load users"
        setError({ action: "load", message })
      } finally {
        setLoading(false)
      }
    },
    []
  )

  useEffect(() => {
    if (!autoLoad || !hydrated) return
    const memoryFresh =
      usersCache.data && Date.now() - usersCache.fetchedAt < cacheTimeMs
    const storageCache = readCache(cacheTimeMs)
    if (memoryFresh || storageCache) {
      const cached = (memoryFresh && usersCache.data) || storageCache?.data || []
      setUsers(cached)
      setLoading(false)
      if (revalidateOnMount) {
        loadUsers({ showLoading: false })
      }
      return
    }
    loadUsers()
  }, [autoLoad, cacheTimeMs, loadUsers, revalidateOnMount])

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return users
    return users.filter((user) => {
      const haystack = [
        user.full_name,
        user.display_name,
        user.email,
        user.role,
        user.user_id,
        user.id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [users, query])

  const totals = useMemo(() => {
    const total = users.length
    const hasRole = users.some((user) => typeof user.role === "string" && user.role.length > 0)
    const hasOnline = users.some((user) => typeof user.is_online === "boolean")
    const admins = hasRole
      ? users.filter((user) => user.role?.toLowerCase() === "admin").length
      : null
    const online = hasOnline ? users.filter((user) => user.is_online).length : null
    return { total, admins, online }
  }, [users])

  return {
    users,
    filteredUsers,
    loading,
    error,
    query,
    setQuery,
    totals,
    reload: () => loadUsers({ showLoading: true }),
  }
}
