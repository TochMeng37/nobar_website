import { notFound } from "next/navigation"
import { HeaderClient } from "@/components/client/headers"
import { ThemeProvider } from "@/hook/use-theme"
import { LanguageProvider } from "@/components/i18n/LanguageProvider"
import { locales, type Locale } from "@/lib/i18n"
import { Footer } from "@/components/client/footer"

export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  // Invalid locales should hard-404 to prevent accidental fallthrough.
  if (!locales.includes(locale as Locale)) {
    notFound()
  }

  const resolvedLocale = locale as Locale

  return (
    <LanguageProvider locale={resolvedLocale}>
      <ThemeProvider>
        <div className="min-h-screen bg-background">
          <HeaderClient />
          <main className="mx-auto py-8">{children}</main>
          <Footer/>
        </div>
      </ThemeProvider>
    </LanguageProvider>
  )
}
