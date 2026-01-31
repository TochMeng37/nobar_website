import Link from "next/link"
import { notFound } from "next/navigation"

import { ArticleDetailActions } from "@/components/admin/articles/article-detail-actions"
import { localizedAdminHref } from "@/lib/admin-route-map"
import { locales } from "@/lib/i18n"
import type { AdminArticleDetail } from "@/types/article"

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8781").replace(/\/+$/, "")

type ArticleDetailPageProps = {
  params: Promise<{
    locale: string
    id: string
  }>
}

const formatTimestamp = (value?: string | null) => {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return "—"
  }
  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

const fetchArticle = async (
  locale: string,
  id?: string
): Promise<AdminArticleDetail | null> => {
  if (!id) {
    return null
  }
  const response = await fetch(`${API_BASE}/articles/${id}?lang=${locale}`, {
    cache: "no-store",
  })

  if (response.status === 404) {
    return null
  }

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(payload?.message || "Unable to load article")
  }

  return payload?.data as AdminArticleDetail | null
}

export default async function AdminArticleDetailPage({ params }: ArticleDetailPageProps) {
  const { locale: localeParam, id } = await params
  if (!id) {
    notFound()
  }

  const locale = locales.includes(localeParam as typeof locales[number]) ? localeParam : "en"
  const article = await fetchArticle(locale, id)
  if (!article) {
    notFound()
  }

  const contentPreview =
    typeof article.content === "string"
      ? article.content
      : JSON.stringify(article.content ?? {}, null, 2)

  return (
    <div className="flex w-full flex-1 flex-col gap-6 px-6 py-6 md:px-10">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Admin</p>
          <h1 className="text-2xl font-semibold leading-tight text-foreground">{article.title}</h1>
          <p className="text-sm text-muted-foreground">
            Locale: {article.lang.toUpperCase()} · Published: {formatTimestamp(article.published_at)}
          </p>
          <p className="text-xs text-muted-foreground">{article.slug}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href={localizedAdminHref(locale, "articles")}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Back to articles
          </Link>
        </div>
      </div>

      <section className="w-full rounded-md border border-border bg-card shadow-sm">
        <div className="grid gap-6 px-6 py-6 md:grid-cols-2 lg:grid-cols-[1.2fr,1fr]">
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Slug</p>
              <p className="text-base font-semibold text-foreground">{article.slug}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Type</p>
              <p className="text-sm text-foreground">{article.type}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">League ID</p>
              <p className="text-sm text-foreground">{article.league_id ?? "N/A"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">AI Score</p>
              <p className="text-sm text-foreground">{article.ai_score.toFixed(2)}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Status</p>
              <p className="text-sm font-semibold text-foreground capitalize">{article.status}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Has errors</p>
              <p className="text-sm text-foreground">{article.has_errors ? "Yes" : "No"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Created</p>
              <p className="text-sm text-foreground">{formatTimestamp(article.created_at)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Updated</p>
              <p className="text-sm text-foreground">{formatTimestamp(article.updated_at)}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full rounded-md border border-border bg-card shadow-sm">
        <div className="space-y-4 px-6 py-6">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Excerpt</p>
            <p className="text-sm text-foreground">{article.excerpt ?? "—"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Content</p>
            <pre className="mt-2 max-h-80 overflow-auto rounded-md border border-border bg-slate-950/40 px-4 py-3 text-xs leading-relaxed text-slate-200">
              {contentPreview}
            </pre>
          </div>
          {article.cover_url && (
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Cover URL</p>
              <a
                href={article.cover_url}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-semibold text-foreground underline-offset-2 hover:underline"
              >
                {article.cover_url}
              </a>
              {article.cover_alt && (
                <p className="text-xs text-muted-foreground">Alt: {article.cover_alt}</p>
              )}
            </div>
          )}
          {article.seo_title && (
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">SEO title</p>
              <p className="text-sm text-foreground">{article.seo_title}</p>
            </div>
          )}
        </div>
      </section>

      <ArticleDetailActions
        articleId={article.id}
        locale={locale}
        initialStatus={article.status}
        initialPublishedAt={article.published_at ?? null}
      />
    </div>
  )
}
