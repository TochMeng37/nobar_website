import { NextResponse } from "next/server"

import { requireAdminSession, AdminAuthError } from "@/lib/admin-server"

type ArticleRequestBody = {
  slug?: string
  leagueId?: number | string | null
  teamId?: number | string | null
  tagIds?: (string | number)[]
  type?: string
  status?: string
  publishedAt?: string | null
  coverImageUrl?: string | null
  coverAltText?: string | null
  aiGenerated?: boolean | null
  aiScore?: number | string | null
  hasErrors?: boolean | null
}

export async function POST(request: Request) {
  try {
    const { supabaseAdmin } = await requireAdminSession(request)
    const body = (await request.json()) as ArticleRequestBody

    const slug = typeof body?.slug === "string" ? body.slug.trim() : ""
    if (!slug) {
      return NextResponse.json(
        { success: false, message: "Slug is required" },
        { status: 400 },
      )
    }

    const payload: Record<string, unknown> = {
      slug,
      type: body.type?.trim() || "news",
      status: body.status?.trim() || "draft",
    }

    const leagueId = parseFiniteNumber(body.leagueId)
    if (leagueId !== null) {
      payload.league_id = leagueId
    }

    const teamIdValue = coerceTeamValue(body.teamId)
    if (teamIdValue !== null) {
      payload.team_id = teamIdValue
    }

    const tagIds = Array.isArray(body.tagIds)
      ? body.tagIds
          .map(value => {
            if (typeof value === "number") {
              return Number.isFinite(value) ? value : null
            }
            if (typeof value === "string") {
              const trimmed = value.trim()
              return trimmed ? trimmed : null
            }
            return null
          })
          .filter((value): value is string | number => value !== null)
      : []
    if (tagIds.length > 0) {
      payload.tag_ids = tagIds
    }

    if (typeof body.aiGenerated === "boolean") {
      payload.ai_generated = body.aiGenerated
    }

    const aiScore = parseFiniteNumber(body.aiScore)
    if (aiScore !== null) {
      payload.ai_score = aiScore
    }

    if (typeof body.hasErrors === "boolean") {
      payload.has_errors = body.hasErrors
    }

    if (typeof body.coverImageUrl === "string" && body.coverImageUrl.trim()) {
      payload.cover_url = body.coverImageUrl.trim()
    }

    if (typeof body.coverAltText === "string" && body.coverAltText.trim()) {
      payload.cover_alt = body.coverAltText.trim()
    }

    if (typeof body.publishedAt === "string" && body.publishedAt.trim()) {
      const publishedDate = new Date(body.publishedAt)
      if (!Number.isNaN(publishedDate.getTime())) {
        payload.published_at = publishedDate.toISOString()
      }
    }

    const { data, error } = await supabaseAdmin
      .from("articles_v2")
      .insert([payload])
      .select("id")
      .single()

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, id: data?.id }, { status: 201 })
  } catch (error) {
    return handleError(error)
  }
}

function coerceTeamValue(value: number | string | null | undefined): number | string | null {
  if (value === null || value === undefined || value === "") return null
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null
  }
  if (typeof value === "string") {
    const trimmed = value.trim()
    if (!trimmed) return null
    const parsed = Number(trimmed)
    if (Number.isFinite(parsed)) {
      return parsed
    }
    return trimmed
  }
  return null
}

function parseFiniteNumber(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") return null
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string") {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) {
      return parsed
    }
  }
  return null
}

function handleError(error: unknown) {
  if (error instanceof AdminAuthError) {
    const status = error.message === "Forbidden" ? 403 : 401
    return NextResponse.json({ success: false, message: error.message }, { status })
  }

  const message = error instanceof Error ? error.message : "Unable to create article"
  return NextResponse.json({ success: false, message }, { status: 500 })
}
