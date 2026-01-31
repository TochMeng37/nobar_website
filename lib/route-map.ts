import { isLocale, locales, type Locale } from "@/lib/i18n"

export const routeMap = {
  home: {
    en: "",
    id: "",
    vi: "",
    km: "",
    zh: "",
  },
  "sign-in": {
    en: "sign-in",
    id: "masuk",
    vi: "dang-nhap",
    km: "ចូល",
    zh: "登录",
  },
  "sign-up": {
    en: "sign-up",
    id: "mendaftar",
    vi: "dang-ky",
    km: "ចុះឈ្មោះ",
    zh: "注册",
  },
  admin: {
    en: "admin",
    id: "administrasi",
    vi: "quan-tri",
    km: "គ្រប់គ្រង",
    zh: "\u7ba1\u7406",
  },
  livescore: {
    en: "livescore",
    id: "skor-langsung",
    km: "លទ្ធផលផ្ទាល់",
    zh: "即时比分",
    vi: "ty-so-truc-tiep",
  },
  "jadwal-tv": {
    en: "tv-schedule",
    id: "jadwal-tv",
    vi: "lich-phat-song",
    km: "កាលវិភាគ-ទូរទស្សន៍",
    zh: "电视赛程",
  },
  kompetisi: {
    en: "competitions",
    id: "kompetisi",
    vi: "giai-dau",
    km: "ការ-ប្រកួត",
    zh: "赛事",
  },
  leagues: {
    en: "leagues",
    id: "liga",
    vi: "giaidau",
    km: "លីក",
    zh: "联赛",
  },
  klub: {
    en: "klub",
    id: "klub",
    vi: "clb",
    km: "ក្លឹប",
    zh: "俱乐部",
  },
} as const

export type RouteKey = keyof typeof routeMap

const routeKeys = Object.keys(routeMap) as RouteKey[]
const encodeSegment = (value: string) => encodeURIComponent(value)
const encodePath = (value: string) =>
  value
    .split("/")
    .filter((segment) => segment.length > 0)
    .map((segment) => encodeSegment(segment))
    .join("/")
const decodeSegment = (value: string) => {
  if (!value.includes("%")) return value
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export const getCanonicalSlug = (routeKey: RouteKey) =>
  routeKey === "home" ? "" : routeKey

export const getLocalizedSlug = (locale: Locale, routeKey: RouteKey) =>
  routeMap[routeKey][locale]

export const getRouteKeyFromSlug = (locale: Locale, slug: string): RouteKey | null => {
  for (const key of routeKeys) {
    const localized = routeMap[key][locale]
    if (slug === localized || slug === getCanonicalSlug(key)) {
      return key
    }
  }
  return null
}

export const getRouteKeyFromAnySlug = (slug: string): RouteKey | null => {
  for (const key of routeKeys) {
    if (slug === getCanonicalSlug(key)) return key
    for (const locale of locales) {
      if (slug === routeMap[key][locale]) return key
    }
  }
  return null
}

export const localizedHref = (locale: Locale, routeKey: RouteKey, restPath = "") => {
  const slug = getLocalizedSlug(locale, routeKey)
  const normalizedRest = restPath.replace(/^\/+/, "")
  const encodedRest = normalizedRest ? encodePath(normalizedRest) : ""
  if (!slug) {
    return encodedRest ? `/${locale}/${encodedRest}` : `/${locale}`
  }
  const encodedSlug = encodeSegment(slug)
  return encodedRest
    ? `/${locale}/${encodedSlug}/${encodedRest}`
    : `/${locale}/${encodedSlug}`
}

export type RouteMatch = {
  locale: Locale
  routeKey: RouteKey | null
  rest: string[]
}

export const getRouteMatch = (pathname: string): RouteMatch | null => {
  const segments = pathname
    .split("/")
    .filter(Boolean)
    .map((segment) => decodeSegment(segment))
  const locale = segments[0]
  if (!isLocale(locale)) return null

  const slug = segments[1]
  if (!slug) {
    return { locale, routeKey: "home", rest: [] }
  }

  const routeKey = getRouteKeyFromSlug(locale, slug) ?? getRouteKeyFromAnySlug(slug)
  if (routeKey) {
    return { locale, routeKey, rest: segments.slice(2) }
  }

  return { locale, routeKey: null, rest: segments.slice(1) }
}


