import { redirect } from "next/navigation"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { resolveLocale } from "@/lib/i18n"
import { localizedHref } from "@/lib/route-map"

export default async function RedirectPage() {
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

  if (profile?.role === "admin" || profile?.role === "editor") {
    redirect(localizedHref(locale, "admin"))
  }

  redirect(`/${locale}`)
}
