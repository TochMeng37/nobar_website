"use client"

import { Sun, Moon } from "lucide-react"

import { useTheme } from "@/hook/use-theme"
import { useLanguage } from "@/hook/useLanguage"
import type { TranslationKey } from "@/lib/i18n"
import FooterLanguageSelector from "./FooterLanguageSelector"

export function Footer() {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === "dark"
  const t = useLanguage((state) => state.t)

  // const links: Array<{ labelKey: TranslationKey; href: string }> = [
  //   { labelKey: "footerContact", href: "#" },
  //   { labelKey: "footerTerms", href: "#" },
  //   { labelKey: "footerPrivacy", href: "#" },
  //   { labelKey: "footerCareers", href: "#" },
  //   { labelKey: "footerGoalAndroid", href: "#" },
  //   { labelKey: "footerGoalIos", href: "#" },
  //   { labelKey: "footerGoalLive", href: "#" },
  // ]
  const LANG_OPTIONS = [
    { code: "en", flag: "🇺🇸", labelKey: "english" },
    { code: "id", flag: "🇮🇩", labelKey: "indonesian" },
    { code: "vi", flag: "🇻🇳", labelKey: "vietnamese" },
    { code: "km", flag: "🇰🇭", labelKey: "khmer" },
    { code: "zh", flag: "🇨🇳", labelKey: "chinese" },
  ] as const

  return (
    <footer className="border-t border-border bg-card text-card-foreground py-12 transition-colors">
      <div className="mx-auto max-w-350 px-4 sm:px-6 lg:px-10">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <span className="text-3xl font-bold tracking-tight text-foreground">
              NOBAR
            </span>
            <span className="absolute -top-1 -right-3 h-2 w-2 rounded-full bg-foreground"></span>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
          {/* {links.map((link, index) => (
            <div key={link.labelKey} className="flex items-center">
              <a href={link.href} className="transition-colors hover:text-foreground">
                {t(link.labelKey)}
              </a>
              {index < links.length - 1 && <span className="mx-3 text-border">|</span>}
            </div>
          ))} */}
          {/* Theme Toggle */}
          <span className="mx-3 text-border">|</span>
          <div className="flex items-center gap-1 rounded-full border border-border bg-background/60 p-1 shadow-sm transition-colors">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`rounded-full p-1 transition-colors ${!isDark ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}
              aria-label={t("light")}
              aria-pressed={!isDark}
            >
              <Sun className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`rounded-full p-1 transition-colors ${isDark ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}
              aria-label={t("dark")}
              aria-pressed={isDark}
            >
              <Moon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Country Selector */}
        <div className="mb-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
           <FooterLanguageSelector t={t} />
        </div>

        {/* Copyright */}
        <p className="mx-auto max-w-4xl text-center text-xs leading-relaxed text-muted-foreground">
          {t("footerCopyright")}
        </p>
      </div>
    </footer>
  )
}
