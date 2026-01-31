import { NextResponse } from "next/server"

import { requireAdminSession, AdminAuthError } from "@/lib/admin-server"

type TranslationInput = {
  language?: string
  title?: string
  excerpt?: string | null
  blocks?: unknown[]
  seoTitle?: string | null
  seoDescription?: string | null
}

export async function POST(
  request: Request,
  { params }: { params: { id?: string } },
) {
  try {
    const { supabaseAdmin } = await requireAdminSession(request)

    const articleId = params?.id
    if (!articleId) {
      return NextResponse.json(
        { success: false, message: "Missing article id" },
        { status: 400 },
      )
    }

    const translations = (await request.json()) as TranslationInput[]
    if (!Array.isArray(translations) || translations.length === 0) {
      return NextResponse.json(
        { success: false, message: "Translations payload must be a non-empty array" },
        { status: 400 },
      )
    }

    const payloads = translations
      .map(translation =>
        buildTranslationPayload(articleId, translation),
      )
      .filter(
        (payload): payload is Record<string, unknown> => payload !== null,
      )

    if (payloads.length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid translations provided" },
        { status: 400 },
      )
    }

    let insertion = await supabaseAdmin
      .from("article_translations")
      .insert(payloads)
      .select("lang")

    if (insertion.error) {
      const msg = insertion.error.message ?? ""
      if (/(seo_description)/i.test(msg)) {
        const sanitized = payloads.map(payload => {
          const copy = { ...payload }
          delete copy.seo_description
          return copy
        })
        insertion = await supabaseAdmin
          .from("article_translations")
          .insert(sanitized)
          .select("lang")
      }
    }

    if (insertion.error) {
      return NextResponse.json(
        { success: false, message: insertion.error.message },
        { status: 500 },
      )
    }

    return NextResponse.json({ success: true }, { status: 201 })
  } catch (error) {
    return handleError(error)
  }
}

function buildTranslationPayload(
  articleId: string,
  translation: TranslationInput,
): Record<string, unknown> | null {
  const title = typeof translation.title === "string" ? translation.title.trim() : ""
  const language = typeof translation.language === "string" ? translation.language.trim() : ""

  if (!title || !language) {
    return null
  }

  return {
    article_id: articleId,
    lang: language,
    title,
    excerpt: translation.excerpt?.trim() || null,
    content: Array.isArray(translation.blocks) ? translation.blocks : [],
    seo_title: translation.seoTitle?.trim() || null,
    seo_description: translation.seoDescription?.trim() || null,
  }
}

function handleError(error: unknown) {
  if (error instanceof AdminAuthError) {
    const status = error.message === "Forbidden" ? 403 : 401
    return NextResponse.json({ success: false, message: error.message }, { status })
  }

  const message =
    error instanceof Error ? error.message : "Unable to save translations"
  return NextResponse.json({ success: false, message }, { status: 500 })
}
