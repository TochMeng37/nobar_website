import { NextResponse } from "next/server"

import { requireAdminSession, AdminAuthError } from "@/lib/admin-server"

const MAX_UPLOAD_SIZE = 10 * 1024 * 1024 // 10MB

export async function POST(request: Request) {
  try {
    await requireAdminSession(request)

    const formData = await request.formData()
    const file = formData.get("file")
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Missing file" },
        { status: 400 },
      )
    }

    const buffer = await file.arrayBuffer()
    if (buffer.byteLength > MAX_UPLOAD_SIZE) {
      return NextResponse.json(
        { success: false, message: "File is too large" },
        { status: 400 },
      )
    }

    const base64 = Buffer.from(buffer).toString("base64")
    const url = `data:${file.type || "application/octet-stream"};base64,${base64}`

    return NextResponse.json({ success: true, url })
  } catch (error) {
    return handleError(error)
  }
}

function handleError(error: unknown) {
  if (error instanceof AdminAuthError) {
    const status = error.message === "Forbidden" ? 403 : 401
    return NextResponse.json({ success: false, message: error.message }, { status })
  }

  const message = error instanceof Error ? error.message : "Unable to upload file"
  return NextResponse.json({ success: false, message }, { status: 500 })
}
