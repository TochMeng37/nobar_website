import { env } from "@/app/env"
import { NextResponse } from "next/server"

export async function GET() {
  const baseUrl = env.API_BASE_URL.trim().replace(/\/+$/, "")
  const url = `${baseUrl}/v1/public/leagues`

  try {
    const res = await fetch(url, { next: { revalidate: 3600 } })

    if (!res.ok) {
      const body = await res.text().catch(() => "")
      console.error("Failed to fetch leagues:", { status: res.status, url, body })
      return NextResponse.json(
        { error: "Failed to fetch leagues", status: res.status, detail: body },
        { status: res.status },
      )
    }

    const data = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Leagues route error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
