"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Globe, LogOut, ChevronRight, Settings } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { supabase } from "@/lib/supabase/client"
import { useLanguageSwitcher } from "@/hook/useLanguageSwitcher"
import { localizedHref } from "@/lib/route-map"
const LANGUAGES = [
  { code: "en", label: "EN", key: "english" },
  { code: "id", label: "ID", key: "indonesian" },
  { code: "vi", label: "VI", key: "vietnamese" },
  { code: "km", label: "KM", key: "khmer" },
  { code: "zh", label: "ZH", key: "chinese" },
]
export default function SettingsPopover({ children }) {
  const [open, setOpen] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)
  
  const router = useRouter()
  const { lang, t, switchLanguage } = useLanguageSwitcher()

  const languageLabel = lang === "id" ? t("indonesian") : t("english")

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push(localizedHref(lang, "sign-in"))
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="start" side="top">
        <div className="p-3">
          <div className="space-y-0.5">
            <button className="flex items-center gap-3 w-full px-3 py-2.5 text-sm text-left hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
              <Settings className="h-4 w-4 text-zinc-500" />
              <span className="lexend-400">{t("settings")}</span>
            </button>

            <Popover open={languageOpen} onOpenChange={setLanguageOpen}>
              <PopoverTrigger asChild>
                <button className="flex items-center gap-3 w-full px-3 py-2.5 text-sm text-left hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
                  <Globe className="h-4 w-4 text-zinc-500" />
                  <span className="lexend-400">{t("language")}</span>
                  <span className="ml-auto flex items-center gap-2 text-xs text-zinc-400">
                    <span>{languageLabel}</span>
                    <ChevronRight className="h-4 w-4" />
                  </span>
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-44 p-1" side="right" align="start">
  {LANGUAGES.map((lang) => (
    <button
      key={lang.code}
      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
      onClick={() => {
        switchLanguage(lang.code)
        setLanguageOpen(false)
      }}
    >
      <span className="w-6 text-zinc-500 lexend-400">
        {lang.label}
      </span>
      <span className="lexend-400 text-[13px]">
        {t(lang.key)}
      </span>
    </button>
  ))}
</PopoverContent>
            </Popover>
          </div>
          <div className="my-2 border-t border-zinc-200 dark:border-zinc-700" />
          <button
            className="flex items-center gap-3 w-full px-3 py-2.5 text-sm text-left hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors text-red-600 dark:text-red-400"
            onClick={handleLogout}
            type="button"
          >
            <LogOut className="h-4 w-4" />
            <span className="lexend-400">{t("logout")}</span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
