export type AdminArticleSummary = {
  id: string
  slug: string
  league_id: number | null
  type: string
  status: string
  title: string
  lang: string
  published_at?: string | null
}

export type AdminArticleDetail = AdminArticleSummary & {
  ai_generated: boolean
  ai_score: number
  has_errors: boolean
  cover_url?: string | null
  cover_alt?: string | null
  created_at: string
  updated_at: string
  excerpt?: string | null
  content: unknown
  seo_title?: string | null
}
