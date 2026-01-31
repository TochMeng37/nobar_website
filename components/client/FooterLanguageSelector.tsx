import { useLanguageSwitcher } from "@/hook/useLanguageSwitcher"
import { useState } from "react"

function FooterLanguageSelector({
  t,
}: {
  t: (key: any) => string
}) {
  const { activeLocale, switchLanguage } = useLanguageSwitcher()
  const [open, setOpen] = useState(false)

  const LANG_OPTIONS = [
    { code: "en", flag: "🇺🇸", labelKey: "english" },
    { code: "id", flag: "🇮🇩", labelKey: "indonesian" },
    { code: "vi", flag: "🇻🇳", labelKey: "vietnamese" },
    { code: "km", flag: "🇰🇭", labelKey: "khmer" },
    { code: "zh", flag: "🇨🇳", labelKey: "chinese" },
  ] as const

  const active =
    LANG_OPTIONS.find((l) => l.code === activeLocale) ??
    LANG_OPTIONS[0]

  return (
    <div className="mb-6 flex justify-center">
      <div className="relative">
        {/* Active language */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <span className="text-lg">{active.flag}</span>
          <span>{t(active.labelKey)}</span>
        </button>

        {/* Dropdown */}
        {open && (
          <div className="absolute bottom-full left-1/2 z-50 mb-2 w-44 -translate-x-1/2 rounded-md border border-border bg-card p-1 shadow-lg">
            {LANG_OPTIONS.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  switchLanguage(lang.code)
                  setOpen(false)
                }}
                className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                  activeLocale === lang.code
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                <span className="text-lg">{lang.flag}</span>
                <span className="text-[13px]">
                  {t(lang.labelKey)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
export default FooterLanguageSelector