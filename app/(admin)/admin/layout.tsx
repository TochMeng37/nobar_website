import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { createServerClient } from "@supabase/ssr"
import AIAssistantUI from "@/components/admin/AIAssistantUI"
import { LanguageProvider } from "@/components/i18n/LanguageProvider"
import { resolveLocale, withLocale } from "@/lib/i18n"
import { localizedHref } from "@/lib/route-map"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const locale = resolveLocale(
    cookieStore.get("locale")?.value ?? cookieStore.get("lang")?.value
  )
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(localizedHref(locale, "sign-in"))
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (!profile || (profile.role !== "admin" && profile.role !== "editor")) {
    redirect(withLocale(locale, "/"))
  }

  return (
    <LanguageProvider locale={locale}>
      <AIAssistantUI>{children}</AIAssistantUI>
    </LanguageProvider>
  )
}
