import Link from "next/link"

import { localizedAdminHref } from "@/lib/admin-route-map"
import { localizedHref } from "@/lib/route-map"
import { locales } from "@/lib/i18n"
import type { AdminArticleSummary } from "@/types/article"

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8781"

type Article = AdminArticleSummary

async function fetchArticles(lang: string) {
  const response = await fetch(`${API_BASE}/articles?lang=${lang}&limit=20`, {
    cache: "no-store",
  })
  if (!response.ok) {
    throw new Error("Unable to load articles")
  }

  const payload = await response.json().catch(() => null)
  return Array.isArray(payload?.data) ? (payload.data as Article[]) : []
}

type AdminArticlesPageProps = {
  params: {
    locale: string
  }
}

export default async function AdminArticlesPage({ params }: AdminArticlesPageProps) {
  const locale = locales.includes(params.locale as typeof locales[number])
    ? params.locale
    : "en"
  const articles = await fetchArticles(locale)

  return (
    <div className="space-y-6 px-6 py-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Admin</p>
          <h1 className="text-2xl font-semibold leading-tight text-foreground">Articles</h1>
          <p className="text-sm text-muted-foreground">Manage published articles for {locale.toUpperCase()}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={localizedAdminHref(locale, "articles", "new")}
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Create article
          </Link>
          <Link
            href={localizedHref(locale, "admin")}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Back to dashboard
          </Link>
        </div>
      </div>

      <section className=" rounded-md border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">Articles</p>
            <p className="text-xs text-muted-foreground">{articles.length} entries</p>
          </div>
          <div className="text-xs text-muted-foreground">Lang: {locale.toUpperCase()}</div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead>
            <tr className="text-left text-xs uppercase tracking-[0.3em] text-muted-foreground">
              <th className="px-6 py-3">Title</th>
              <th className="px-6 py-3">Locale</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Published</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((article) => (
                <tr key={article.id} className="border-t border-border hover:bg-muted/40">
                <td className="px-6 py-3">
                    <div className="font-semibold">
                      <Link
                        href={localizedAdminHref(locale, "articles", article.id)}
                        className="text-foreground hover:underline"
                      >
                        {article.title}
                      </Link>
                    </div>
                    <div className="text-xs text-muted-foreground">{article.slug}</div>
                  </td>
                  <td className="px-6 py-3">{article.lang.toUpperCase()}</td>
                  <td className="px-6 py-3 capitalize">{article.status}</td>
                  <td className="px-6 py-3">
                    {article.published_at
                      ? new Date(article.published_at).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })
                      : "-"}
                  </td>
                  <td className="px-6 py-3 text-right space-x-2">
                    <button
                      type="button"
                      className="rounded-full border border-emerald-500/60 px-3 py-1 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-50"
                    >
                      Set Published
                    </button>
                    <button
                      type="button"
                      className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                    >
                      Set Draft
                    </button>
                    <button
                      type="button"
                      className="rounded-full border border-destructive px-3 py-1 text-xs font-semibold text-destructive transition hover:bg-destructive/10"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {articles.length === 0 && (
                <tr>
                <td className="px-6 py-6 text-center text-sm text-muted-foreground" colSpan={5}>
                  No articles found for this locale.
                </td>
              </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
