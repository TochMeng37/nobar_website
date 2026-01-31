import { locales, type Locale } from "@/lib/i18n"
import { localizedHref } from "@/lib/route-map"

export const adminSubrouteMap = {
  "ai-task": {
    en: "ai-task",
    id: "proses-ai",
    vi: "nhiem-vu-ai",
    km: "ai-task",
    zh: "\u4eba\u5de5\u667a\u80fd\u4efb\u52a1",
  },
  articles: {
    en: "articles",
    id: "artikel",
    vi: "bai-viet",
    km: "articles",
    zh: "\u6587\u7ae0",
  },
  leagues: {
    en: "leagues",
    id: "liga",
    vi: "giai-dau",
    km: "leagues",
    zh: "\u8054\u8d5b",
  },
  users: {
    en: "users",
    id: "pengguna",
    vi: "nguoi-dung",
    km: "users",
    zh: "\u7528\u6237",
  },
  settings: {
    en: "settings",
    id: "pengaturan",
    vi: "cai-dat",
    km: "settings",
    zh: "\u8bbe\u7f6e",
  },
} as const

export type AdminSubrouteKey = keyof typeof adminSubrouteMap

export const adminSettingsSubrouteMap = {
  theme: {
    en: "theme",
    id: "tema",
    vi: "chu-de",
    km: "theme",
    zh: "\u4e3b\u9898",
  },
} as const

export type AdminSettingsSubrouteKey = keyof typeof adminSettingsSubrouteMap

const adminSubrouteKeys = Object.keys(adminSubrouteMap) as AdminSubrouteKey[]
const adminSettingsSubrouteKeys = Object.keys(
  adminSettingsSubrouteMap
) as AdminSettingsSubrouteKey[]
const encodeSegment = (value: string) => encodeURIComponent(value)
const encodePath = (value: string) =>
  value
    .split("/")
    .filter((segment) => segment.length > 0)
    .map((segment) => encodeSegment(segment))
    .join("/")

export const getCanonicalAdminSubroute = (key: AdminSubrouteKey) => key

export const getLocalizedAdminSubroute = (locale: Locale, key: AdminSubrouteKey) =>
  adminSubrouteMap[key][locale]

export const getAdminSubrouteKeyFromSlug = (
  locale: Locale,
  slug: string
): AdminSubrouteKey | null => {
  for (const key of adminSubrouteKeys) {
    const localized = adminSubrouteMap[key][locale]
    if (slug === localized || slug === getCanonicalAdminSubroute(key)) {
      return key
    }
  }
  return null
}

export const getAdminSubrouteKeyFromAnySlug = (
  slug: string
): AdminSubrouteKey | null => {
  for (const key of adminSubrouteKeys) {
    if (slug === getCanonicalAdminSubroute(key)) return key
    for (const locale of locales) {
      if (slug === adminSubrouteMap[key][locale]) return key
    }
  }
  return null
}

export const getCanonicalAdminSettingsSubroute = (key: AdminSettingsSubrouteKey) => key

export const getLocalizedAdminSettingsSubroute = (
  locale: Locale,
  key: AdminSettingsSubrouteKey
) => adminSettingsSubrouteMap[key][locale]

export const getAdminSettingsSubrouteKeyFromSlug = (
  locale: Locale,
  slug: string
): AdminSettingsSubrouteKey | null => {
  for (const key of adminSettingsSubrouteKeys) {
    const localized = adminSettingsSubrouteMap[key][locale]
    if (slug === localized || slug === getCanonicalAdminSettingsSubroute(key)) {
      return key
    }
  }
  return null
}

export const getAdminSettingsSubrouteKeyFromAnySlug = (
  slug: string
): AdminSettingsSubrouteKey | null => {
  for (const key of adminSettingsSubrouteKeys) {
    if (slug === getCanonicalAdminSettingsSubroute(key)) return key
    for (const locale of locales) {
      if (slug === adminSettingsSubrouteMap[key][locale]) return key
    }
  }
  return null
}

export const localizedAdminHref = (
  locale: Locale,
  key: AdminSubrouteKey,
  restPath = ""
) => {
  const base = localizedHref(locale, "admin")
  const slug = getLocalizedAdminSubroute(locale, key)
  const normalizedRest = restPath.replace(/^\/+/, "")
  const encodedRest = normalizedRest ? encodePath(normalizedRest) : ""
  const encodedSlug = encodeSegment(slug)

  return encodedRest
    ? `${base}/${encodedSlug}/${encodedRest}`
    : `${base}/${encodedSlug}`
}

export const localizedAdminSettingsHref = (
  locale: Locale,
  key: AdminSettingsSubrouteKey,
  restPath = ""
) => {
  const base = localizedAdminHref(locale, "settings")
  const slug = getLocalizedAdminSettingsSubroute(locale, key)
  const normalizedRest = restPath.replace(/^\/+/, "")
  const encodedRest = normalizedRest ? encodePath(normalizedRest) : ""
  const encodedSlug = encodeSegment(slug)

  return encodedRest
    ? `${base}/${encodedSlug}/${encodedRest}`
    : `${base}/${encodedSlug}`
}
