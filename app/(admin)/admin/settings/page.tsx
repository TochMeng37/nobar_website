import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { resolveLocale } from "@/lib/i18n"
import { localizedAdminSettingsHref } from "@/lib/admin-route-map"

export default async function AdminSettingsPage() {
  const cookieStore = await cookies()
  const locale = resolveLocale(
    cookieStore.get("locale")?.value ?? cookieStore.get("lang")?.value
  )

  redirect(localizedAdminSettingsHref(locale, "theme"))
}
