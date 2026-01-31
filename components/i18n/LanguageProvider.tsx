"use client"

import { useEffect, type ReactNode } from "react"
import { useLanguage } from "@/hook/useLanguage"
import { isLocale, type Locale } from "@/lib/i18n"

type LanguageProviderProps = {
  locale: Locale
  children: ReactNode
}

export function LanguageProvider({ locale, children }: LanguageProviderProps) {
  const setLang = useLanguage((state) => state.setLang)

  useEffect(() => {
    if (!isLocale(locale)) return
    // Keep the client store aligned with the URL locale.
    setLang(locale)
  }, [locale, setLang])

  return <>{children}</>
}
