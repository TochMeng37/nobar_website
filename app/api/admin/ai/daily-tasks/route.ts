import { openai } from "@/lib/ai/openai"
import { DAILY_TASK_SYSTEM_PROMPT } from "@/lib/ai/prompts"
import { buildDailySnapshot } from "@/lib/ai/snapshot"

export async function POST() {
  const snapshot = await buildDailySnapshot()

  const resp = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    temperature: 0.2,
    messages: [
      { role: "system", content: DAILY_TASK_SYSTEM_PROMPT },
      { role: "user", content: JSON.stringify(snapshot) },
    ],
  })

  const raw = resp.choices[0]?.message?.content ?? "{}"

  try {
    const data = JSON.parse(raw)
    return Response.json({ success: true, snapshot, ai: data })
  } catch {
    return Response.json(
      { success: false, message: "Invalid JSON from AI", raw },
      { status: 500 }
    )
  }
}
