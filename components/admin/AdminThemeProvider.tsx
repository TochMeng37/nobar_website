"use client"

import { useEffect, useState } from "react"

const THEMES = ["default", "cny", "ramadan", "christmas", "matchday"] as const

export function AdminThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"default" | string>("default")

  useEffect(() => {
    fetch("/v1/public/settings/theme")
      .then((r) => r.json())
      .then((res) => {
        if (res?.theme_active && THEMES.includes(res.theme_active)) {
          setTheme(res.theme_active)
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    // Apply global theme class
    document.documentElement.dataset.appTheme = theme
  }, [theme])

  return children
}
