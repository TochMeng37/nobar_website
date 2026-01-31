"use client"

import { create } from "zustand"
import { defaultLocale, i18n, isLocale, type Locale, type TranslationKey } from "@/lib/i18n"

type LangStore = {
  lang: Locale
  setLang: (lang: Locale) => void
  t: (key: TranslationKey) => string
}

const STORAGE_KEY = "lang"
const COOKIE_KEY = "lang"

// Keep server/client initial render consistent; hydrate later from URL/localStorage.
const getInitialLang = (): Locale => defaultLocale
const createTranslator = (lang: Locale) => (key: TranslationKey) =>
  i18n[lang]?.[key] ?? i18n.en[key] ?? String(key)

// Server redirects read this cookie to choose the initial locale.
const setLanguageCookie = (lang: Locale) => {
  if (typeof document === "undefined") return
  const maxAge = 60 * 60 * 24 * 365
  document.cookie = `${COOKIE_KEY}=${lang}; path=/; max-age=${maxAge}`
}

export const useLanguage = create<LangStore>((set, get) => ({
  lang: getInitialLang(),
  setLang: (lang) => {
    if (!isLocale(lang)) return
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, lang)
      document.documentElement.lang = lang
      setLanguageCookie(lang)
    }
    if (get().lang !== lang) {
      set({ lang, t: createTranslator(lang) })
    }
  },
  t: createTranslator(getInitialLang()),
}))
