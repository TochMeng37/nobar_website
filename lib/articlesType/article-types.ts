export interface ArticleContent {
  type: "heading" | "paragraph" | "list" | "image-slot" | "quote" | "divider"
  level?: number
  text?: string
  items?: string[]
  topic?: string
  src?: string
  caption?: string
  author?: string
}

export type ContentBlock = ArticleContent

export interface ArticleSEO {
  title: string
  description: string
}

export interface ArticleImage {
  id: string
  url: string
  alt: string
  caption?: string
}

export interface ArticleImageSlot {
  id?: string | number
  topic: string
  url?: string
}

export interface Article {
  id: string
  title: string
  slug: string
  subtitle: string
  content: ArticleContent[]
  hero_image: string
  images: ArticleImage[]
  gallery_images: ArticleImage[]
  image_slots?: ArticleImageSlot[]
  category: string
  league: string
  author: string
  tags: string[]
  status: "draft" | "published" | "scheduled"
  featured: boolean
  read_time: string
  published_at: string
  scheduled_for: string
  fixture_id: string
  team_id: string
  player_id: string
  seo: ArticleSEO
  created_at: string
  updated_at: string
}

export const ARTICLE_CATEGORIES = [
  "Match Preview",
  "Match Report",
  "Transfer News",
  "Analysis",
  "Opinion",
  "Interview",
  "Breaking News",
  "Feature",
] as const

export const LEAGUES = [
  "Premier League",
  "La Liga",
  "Serie A",
  "Bundesliga",
  "Ligue 1",
  "Champions League",
  "Europa League",
  "International",
] as const

export const defaultArticle: Partial<Article> = {
  title: "",
  slug: "",
  subtitle: "",
  content: [],
  hero_image: "",
  images: [],
  gallery_images: [],
  image_slots: [],
  category: "",
  league: "",
  author: "",
  tags: [],
  status: "draft",
  featured: false,
  read_time: "",
  published_at: "",
  scheduled_for: "",
  fixture_id: "",
  team_id: "",
  player_id: "",
  seo: { title: "", description: "" },
}
