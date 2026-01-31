import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { resolveLocale } from "@/lib/i18n"
import { localizedAdminHref } from "@/lib/admin-route-map"

export default async function AdminPage() {
  const cookieStore = await cookies()
  const locale = resolveLocale(
    cookieStore.get("locale")?.value ?? cookieStore.get("lang")?.value
  )

  redirect(localizedAdminHref(locale, "leagues"))
}
