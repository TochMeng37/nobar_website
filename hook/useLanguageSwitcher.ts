"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useLanguage } from "@/hook/useLanguage"
import { isLocale, type Locale } from "@/lib/i18n"
import { localizedHref, getRouteMatch } from "@/lib/route-map"
import {
  getAdminSubrouteKeyFromAnySlug,
  getAdminSettingsSubrouteKeyFromAnySlug,
  getLocalizedAdminSettingsSubroute,
  getLocalizedAdminSubroute,
} from "@/lib/admin-route-map"

const getLocaleFromPath = (pathname: string): Locale | null => {
  const first = pathname.split("/").filter(Boolean)[0]
  return isLocale(first) ? first : null
}

export function useLanguageSwitcher() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const lang = useLanguage((state) => state.lang)
  const setLang = useLanguage((state) => state.setLang)
  const t = useLanguage((state) => state.t)

  const currentLocale = getLocaleFromPath(pathname)
  const isPublicRoute = currentLocale !== null
  const activeLocale = currentLocale ?? lang

  const getSwitchHref = (next: Locale) => {
    if (!isPublicRoute) return null
    if (!isLocale(next)) return null

    const match = getRouteMatch(pathname)
    if (!match) return null

    let path = ""
    if (match.routeKey) {
      let restSegments = match.rest
      if (match.routeKey === "admin" && match.rest.length > 0) {
        const restCopy = [...match.rest]
        const adminKey = getAdminSubrouteKeyFromAnySlug(restCopy[0])
        if (adminKey) {
          restCopy[0] = getLocalizedAdminSubroute(next, adminKey)
        }
        if (adminKey === "settings" && restCopy.length > 1) {
          const settingsKey = getAdminSettingsSubrouteKeyFromAnySlug(restCopy[1])
          if (settingsKey) {
            restCopy[1] = getLocalizedAdminSettingsSubroute(next, settingsKey)
          }
        }
        restSegments = restCopy
      }
      const restPath = restSegments.length ? `/${restSegments.join("/")}` : ""
      path = `${localizedHref(next, match.routeKey)}${restPath}`
    } else {
      const restPath = match.rest.length ? `/${match.rest.join("/")}` : ""
      path = `/${next}${restPath}`
    }

    const search = searchParams.toString()
    return `${path}${search ? `?${search}` : ""}`
  }

  const switchLanguage = (next: Locale) => {
    if (!isLocale(next) || next === activeLocale) return
    setLang(next)
    // Admin routes never include locale segments, so only update the store.
    if (!isPublicRoute) return

    const url = getSwitchHref(next)
    if (url) {
      router.push(url)
    }
  }

  return { lang, t, isPublicRoute, currentLocale, activeLocale, switchLanguage, getSwitchHref }
}
