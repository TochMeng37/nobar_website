import { createClient, type SupabaseClient } from "@supabase/supabase-js"

import { env } from "@/app/env"

type AdminSession = {
  supabaseAdmin: SupabaseClient
  userId: string
}

class AdminAuthError extends Error {}

export async function requireAdminSession(request: Request): Promise<AdminSession> {
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceKey) {
    throw new AdminAuthError("Missing Supabase credentials")
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
    auth: {
      persistSession: false,
    },
  })

  const token = extractAuthToken(request)
  if (!token) {
    throw new AdminAuthError("Not authenticated")
  }

  const {
    data: { user },
    error: authError,
  } = await supabaseAdmin.auth.getUser(token)

  if (authError || !user) {
    throw new AdminAuthError("Not authenticated")
  }

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle()

  if (profileError) {
    throw new AdminAuthError(profileError.message)
  }

  if (!profile || profile.role !== "admin") {
    throw new AdminAuthError("Forbidden")
  }

  return { supabaseAdmin, userId: user.id }
}

function extractAuthToken(request: Request) {
  const bearer = request.headers.get("authorization")
  if (bearer?.startsWith("Bearer ")) {
    return bearer.slice(7).trim()
  }

  const cookieHeader = request.headers.get("cookie") ?? ""
  const cookies = parseCookieHeader(cookieHeader)
  const accessCookie = cookies.find((cookie) => cookie.name === "sb-access-token")
  if (accessCookie?.value) {
    return accessCookie.value
  }

  const anonCookie = cookies.find((cookie) => cookie.name === "sb-refresh-token")
  return anonCookie?.value ?? null
}

function parseCookieHeader(header: string) {
  return header
    .split(";")
    .map((segment) => segment.trim())
    .filter(Boolean)
    .map((segment) => {
      const index = segment.indexOf("=")
      if (index === -1) {
        return { name: segment, value: "" }
      }
      return {
        name: segment.slice(0, index).trim(),
        value: segment.slice(index + 1).trim(),
      }
    })
}

export { AdminAuthError }
