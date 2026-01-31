"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { Toaster } from "react-hot-toast"
import { useLanguage } from "@/hook/useLanguage"
import { isLocale } from "@/lib/i18n"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const lang = useLanguage((state) => state.lang)
  const setLang = useLanguage((state) => state.setLang)

  useEffect(() => {
    const currentPath =
      typeof window !== "undefined" ? window.location.pathname : pathname
    const maybeLocale = currentPath.split("/").filter(Boolean)[0]
    if (isLocale(maybeLocale) && maybeLocale !== lang) {
      setLang(maybeLocale)
    }
  }, [lang, pathname, setLang])

  return (
    <>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#0A2342",
            color: "#ffffff",
            borderRadius: "12px",
            padding: "12px 16px",
            fontSize: "14px",
          },
          success: {
            style: {
              background: "#4dd7fd",
              color: "#0A2342",
            },
          },
          error: {
            style: {
              background: "#EF4444",
              color: "#ffffff",
            },
          },
        }}
      />
    </>
  )
}
