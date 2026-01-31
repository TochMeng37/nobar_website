import { NextRequest, NextResponse } from "next/server"
import { locales, defaultLocale, type Locale } from "@/lib/i18n"
import { countryToLocale } from "@/lib/geo-language"
import {
  getCanonicalSlug,
  getRouteKeyFromAnySlug,
  getRouteKeyFromSlug,
  type RouteKey,
} from "@/lib/route-map"
import {
  getAdminSubrouteKeyFromSlug,
  getAdminSubrouteKeyFromAnySlug,
  getCanonicalAdminSubroute,
  getAdminSettingsSubrouteKeyFromSlug,
  getAdminSettingsSubrouteKeyFromAnySlug,
  getCanonicalAdminSettingsSubroute,
} from "@/lib/admin-route-map"

type GeoRequest = NextRequest & {
  geo?: {
    country?: string | null
  }
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const decodeSegment = (value: string | undefined) => {
    if (!value) return ""
    if (!value.includes("%")) return value
    try {
      return decodeURIComponent(value)
    } catch {
      return value
    }
  }

  // Skip API & assets
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next()
  }

  const segments = pathname.split("/").filter(Boolean)
  const maybeLocale = segments[0]
  const hasLocale = locales.includes(maybeLocale as Locale)
  const localeOptionalSegments = new Set(["sign-in", "sign-up", "callback", "redirect", "admin"])
  const rewriteToCanonicalKeys = new Set<RouteKey>(["sign-in", "sign-up", "admin"])
  const isAdminRoute = segments[0] === "admin"

  if (!hasLocale && isAdminRoute) {
    return NextResponse.next()
  }

  if (!hasLocale) {
    const savedLocale =
      req.cookies.get("locale")?.value ?? req.cookies.get("lang")?.value
    if (savedLocale && locales.includes(savedLocale as Locale)) {
      return NextResponse.redirect(new URL(`/${savedLocale}${pathname}`, req.url))
    }

    const country =
      (req as GeoRequest).geo?.country ||
      req.headers.get("x-vercel-ip-country") ||
      req.headers.get("cf-ipcountry")

    const detectedLocale = (country && countryToLocale[country]) || defaultLocale

    return NextResponse.redirect(new URL(`/${detectedLocale}${pathname}`, req.url))
  }

  const locale = maybeLocale as Locale
  const cookieLocale =
    req.cookies.get("locale")?.value ?? req.cookies.get("lang")?.value
  const shouldSetLocaleCookie = cookieLocale !== locale
  const withLocaleCookie = (res: NextResponse) => {
    if (!shouldSetLocaleCookie) return res
    const maxAge = 60 * 60 * 24 * 365
    res.cookies.set("locale", locale, { path: "/", maxAge })
    res.cookies.set("lang", locale, { path: "/", maxAge })
    return res
  }
  const slug = decodeSegment(segments[1])
  const authSlug = decodeSegment(segments[2])

  if (slug && localeOptionalSegments.has(slug)) {
    const rest = segments.slice(2)
    const rewriteUrl = req.nextUrl.clone()
    rewriteUrl.pathname = `/${slug}${rest.length ? `/${rest.join("/")}` : ""}`
    return withLocaleCookie(NextResponse.rewrite(rewriteUrl))
  }

  if (slug === "auth") {
    const authRouteTargets = new Set(["callback", "sign-in", "sign-up", "redirect"])
    if (authSlug) {
      const authRouteKey = getRouteKeyFromSlug(locale, authSlug)
      const canonicalAuthSlug = authRouteKey ? getCanonicalSlug(authRouteKey) : authSlug
      if (authRouteTargets.has(canonicalAuthSlug)) {
        const rest = segments.slice(3)
        const rewriteUrl = req.nextUrl.clone()
        rewriteUrl.pathname = `/${canonicalAuthSlug}${rest.length ? `/${rest.join("/")}` : ""}`
        return withLocaleCookie(NextResponse.rewrite(rewriteUrl))
      }
    }
  }

  if (slug) {
    const routeKey =
      getRouteKeyFromSlug(locale, slug) ?? getRouteKeyFromAnySlug(slug)
    if (routeKey) {
      const canonicalSlug = getCanonicalSlug(routeKey)
      const rest = segments.slice(2)

      if (routeKey === "admin" && rest.length > 0) {
        const restSlug = decodeSegment(rest[0])
        const adminSubrouteKey =
          getAdminSubrouteKeyFromSlug(locale, restSlug) ??
          getAdminSubrouteKeyFromAnySlug(restSlug)
        if (adminSubrouteKey) {
          rest[0] = getCanonicalAdminSubroute(adminSubrouteKey)
        }
        if (rest[0] === "settings" && rest.length > 1) {
          const settingsSlug = decodeSegment(rest[1])
          const settingsKey =
            getAdminSettingsSubrouteKeyFromSlug(locale, settingsSlug) ??
            getAdminSettingsSubrouteKeyFromAnySlug(settingsSlug)
          if (settingsKey) {
            rest[1] = getCanonicalAdminSettingsSubroute(settingsKey)
          }
        }
      }

      if (rewriteToCanonicalKeys.has(routeKey)) {
        const rewriteUrl = req.nextUrl.clone()
        const basePath =
          routeKey === "admin"
            ? `/${locale}/${canonicalSlug}`
            : `/${canonicalSlug}`
        rewriteUrl.pathname = `${basePath}${rest.length ? `/${rest.join("/")}` : ""}`
        return withLocaleCookie(NextResponse.rewrite(rewriteUrl))
      }

      if (canonicalSlug && slug !== canonicalSlug) {
        const rewriteUrl = req.nextUrl.clone()
        rewriteUrl.pathname = `/${locale}/${canonicalSlug}${rest.length ? `/${rest.join("/")}` : ""}`
        return withLocaleCookie(NextResponse.rewrite(rewriteUrl))
      }
    }
  }

  return withLocaleCookie(NextResponse.next())
}

export const config = {
  matcher: ["/:path*"],
}
