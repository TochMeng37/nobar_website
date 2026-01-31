import type { NextRequest } from "next/server"
import { middleware as appMiddleware } from "./app/middleware"

export function middleware(req: NextRequest) {
  return appMiddleware(req)
}

export const config = {
  matcher: ["/:path*"],
}
