import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"
import { resolveLocale } from "@/lib/i18n"
import { localizedHref } from "@/lib/route-map"

type Props = {
  searchParams: { code?: string }
}

export default async function AuthCallbackPage({ searchParams }: Props) {
  const cookieStore = await cookies()

  const locale = resolveLocale(
    cookieStore.get("locale")?.value ??
    cookieStore.get("lang")?.value
  )

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        },
      },
    }
  )

  // Required: exchange OAuth code for session.
  if (searchParams.code) {
    const { error } = await supabase.auth.exchangeCodeForSession(searchParams.code)
    if (error) {
      redirect(localizedHref(locale, "sign-in"))
    }
  }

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
