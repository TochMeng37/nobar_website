"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useLanguageSwitcher } from "@/hook/useLanguageSwitcher"
import { locales, type Locale } from "@/lib/i18n"

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const router = useRouter()

  const {
    activeLocale,
    switchLanguage: baseSwitchLanguage,
    getSwitchHref,
    isPublicRoute,
  } = useLanguageSwitcher()

  // ✅ Wrap switchLanguage to also save cookie
  const switchLanguage = (targetLocale: Locale) => {
    document.cookie = `locale=${targetLocale}; path=/; max-age=31536000`
    baseSwitchLanguage(targetLocale)
  }

  // ✅ Prefetch all languages
  useEffect(() => {
    if (!isPublicRoute) return

    locales.forEach((lang) => {
      const href = getSwitchHref(lang)
      if (href) router.prefetch(href)
    })
  }, [getSwitchHref, isPublicRoute, router])

  const buttonClass = (active: boolean) =>
    `rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
      active
        ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
        : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
    }`

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white/80 p-1 dark:border-zinc-800 dark:bg-zinc-950/60 ${className}`}
    >
      <button
        type="button"
        onClick={() => switchLanguage("en")}
        className={buttonClass(activeLocale === "en")}
      >
        EN
      </button>

      <button
        type="button"
        onClick={() => switchLanguage("id")}
        className={buttonClass(activeLocale === "id")}
      >
        ID
      </button>

      <button
        type="button"
        onClick={() => switchLanguage("vi")}
        className={buttonClass(activeLocale === "vi")}
      >
        VI
      </button>

      <button
        type="button"
        onClick={() => switchLanguage("km")}
        className={buttonClass(activeLocale === "km")}
      >
        KM
      </button>

      <button
        type="button"
        onClick={() => switchLanguage("zh")}
        className={buttonClass(activeLocale === "zh")}
      >
        中文
      </button>
    </div>
  )
}
