import { openai } from "@/lib/ai/openai"
import { ARTICLE_GENERATION_PROMPT } from "@/lib/ai/prompts"

type AiTranslation = {
  title: string
  excerpt: string
  blocks: unknown[] // keep flexible; ArticleForm ensures Block[] compatibility
  seoTitle: string
  seoDescription: string
}

type AiArticlePayload = {
  slug: string
  type: "news" | "player_ratings" | "transfers" | "power_rankings" | "features"
  coverImageUrl: string
  coverAltText: string
  translations: Record<"EN" | "ID" | "VI" | "ZH", AiTranslation>
}

type AiApiResponse = {
  success: boolean
  data?: AiArticlePayload
  message?: string
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : ""

  if (!prompt) {
    return Response.json(
      { success: false, message: "Prompt is required" },
      { status: 400 },
    )
  }

  const promptPayload = ARTICLE_GENERATION_PROMPT.replace(
    "PASTE ADMIN PROMPT HERE",
    prompt,
  )

  const completion = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content: promptPayload,
      },
    ],
  })

  const raw = completion.choices[0]?.message?.content ?? ""

  try {
    const data = JSON.parse(raw) as AiArticlePayload
    if (
      !data.slug ||
      !data.type ||
      !data.translations ||
      Object.keys(data.translations).length < 4
    ) {
      return Response.json(
        {
          success: false,
          message: "AI response missing required fields",
          raw,
        },
        { status: 500 },
      )
    }

    return Response.json<AiApiResponse>({ success: true, data })
  } catch (error) {
    return Response.json(
      { success: false, message: "Invalid JSON from AI", raw },
      { status: 500 },
    )
  }
}
