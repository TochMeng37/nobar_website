'use client'

import React from "react"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/hooks/use-toast'
import { useAdminLeagues } from '@/hook/useAdminLeagues'
import { useAdminTags } from '@/hook/useAdminTags'
import { useAdminTeams } from '@/hook/useAdminTeams'
import { generateSlug } from '@/lib/slug'
import BlockEditor from './block-editor'
import { Block } from '@/lib/block-types'
import { ChatCard } from '@/components/admin/chat/chat-card'
import { supabase } from '@/lib/supabase/client'

const parseJsonOrText = async (response: Response) => {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return { message: text }
  }
}

const parseOptionalNumber = (value?: string | number | null) => {
  if (value === undefined || value === null || value === "") return null
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null
  }
  const trimmed = String(value).trim()
  if (!trimmed) return null
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

const NONE_SELECT_VALUE = '__none__'
const ARTICLE_TYPES = ['news', 'player_ratings', 'transfers', 'power_rankings', 'features']
const ARTICLE_STATUSES = ['draft', 'published', 'archived']
const LANGUAGES = [
  { code: 'EN', label: 'English' },
  { code: 'ID', label: 'Indonesian' },
  { code: 'VI', label: 'Vietnamese' },
  { code: 'ZH', label: 'Chinese' },
]

const PROGRESS_STEPS = [
  'Analyzing prompt…',
  'Generating English article…',
  'Translating to ID / VI / ZH…',
  'Formatting content blocks…',
  'Applying data to form…',
]

type AIArticleType = 'news' | 'player_ratings' | 'transfers' | 'power_rankings' | 'features'

interface AITranslation {
  title: string
  excerpt: string
  blocks: Block[]
  seoTitle: string
  seoDescription: string
}

interface AIArticlePayload {
  slug: string
  type: AIArticleType
  coverImageUrl: string
  coverAltText: string
  translations: Record<'EN' | 'ID' | 'VI' | 'ZH', AITranslation>
}

interface AiApiResponse {
  success: boolean
  data?: AIArticlePayload
  message?: string
}

interface Translation {
  language: string
  title: string
  excerpt: string
  blocks: Block[]
  seoTitle: string
  seoDescription: string
}

interface FormData {
  slug: string
  leagueId: string
  teamId: string
  type: string
  status: string
  publishedAt: string
  coverImageUrl: string
  coverAltText: string
  aiGenerated: boolean
  aiScore: number | ''
  hasErrors: boolean
  tagIds: string[]
  translations: Record<string, Translation>
}

type ToastPayload = {
  title: string
  description?: string
  variant?: 'destructive'
}

export function ArticleForm() {
  const router = useRouter()
  const { toast } = useToast()
  const showToast = ({ title, description, variant }: ToastPayload) => {
    const message = description ? `${title} - ${description}` : title
    if (variant === 'destructive') {
      toast.error(message)
    } else {
      toast.success(message)
    }
  }
  const [loading, setLoading] = useState(false)
  const [slugEdited, setSlugEdited] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiStep, setAiStep] = useState('')
  const coverInputRef = useRef<HTMLInputElement>(null)
  const progressTimeouts = useRef<ReturnType<typeof setTimeout>[]>([])

  const clearProgressSequence = () => {
    progressTimeouts.current.forEach(timer => clearTimeout(timer))
    progressTimeouts.current = []
  }

  const startProgressSequence = () => {
    clearProgressSequence()
    setAiStep(PROGRESS_STEPS[0])
    PROGRESS_STEPS.slice(1).forEach((step, index) => {
      const timer = setTimeout(() => {
        setAiStep(step)
      }, (index + 1) * 800)
      progressTimeouts.current.push(timer)
    })
  }

  useEffect(() => clearProgressSequence, [])

  const [formData, setFormData] = useState<FormData>({
    slug: '',
    leagueId: '',
    teamId: '',
    type: 'news',
    status: 'draft',
    publishedAt: '',
    coverImageUrl: '',
    coverAltText: '',
    aiGenerated: false,
    aiScore: '',
    hasErrors: false,
    tagIds: [],
    translations: {
      EN: { language: 'EN', title: '', excerpt: '', blocks: [], seoTitle: '', seoDescription: '' },
      ID: { language: 'ID', title: '', excerpt: '', blocks: [], seoTitle: '', seoDescription: '' },
      VI: { language: 'VI', title: '', excerpt: '', blocks: [], seoTitle: '', seoDescription: '' },
      ZH: { language: 'ZH', title: '', excerpt: '', blocks: [], seoTitle: '', seoDescription: '' },
    },
  })

  const { filteredLeagues, loading: leaguesLoading } = useAdminLeagues()
  const { tags, loading: tagsLoading, error: tagsError } = useAdminTags()
  const { teams, loading: teamsLoading } = useAdminTeams()
  const selectedLeagueId = parseOptionalNumber(formData.leagueId)
  const filteredTeamOptions = useMemo(() => {
    if (!selectedLeagueId) return teams
    return teams.filter(team => parseOptionalNumber(team.league_id) === selectedLeagueId)
  }, [selectedLeagueId, teams])

const englishTitle = formData.translations.EN.title

  const handleEnglishTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value
    setFormData(prev => ({
      ...prev,
      translations: {
        ...prev.translations,
        EN: { ...prev.translations.EN, title: newTitle },
      },
    }))

    if (!slugEdited) {
      setFormData(prev => ({
        ...prev,
        slug: generateSlug(newTitle),
      }))
    }
  }

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      slug: e.target.value,
    }))
    setSlugEdited(true)
  }

  const handleTranslationChange = (
    language: string,
    field: keyof Translation,
    value: string,
  ) => {
    setFormData(prev => ({
      ...prev,
      translations: {
        ...prev.translations,
        [language]: {
          ...prev.translations[language],
          [field]: value,
        },
      },
    }))
  }

  const handleTagToggle = (tagId?: string | number | null) => {
    if (tagId === undefined || tagId === null) return
    const normalized = String(tagId)
    setFormData(prev => {
      const alreadySelected = prev.tagIds.includes(normalized)
      const nextIds = alreadySelected
        ? prev.tagIds.filter(id => id !== normalized)
        : [...prev.tagIds, normalized]
      return { ...prev, tagIds: nextIds }
    })
  }

  const handleClearTags = () => {
    setFormData(prev => ({ ...prev, tagIds: [] }))
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  const applyAIResult = (aiData: AIArticlePayload) => {
    setFormData(prev => ({
      ...prev,
      slug: aiData.slug,
      type: aiData.type,
      coverImageUrl: aiData.coverImageUrl,
      coverAltText: aiData.coverAltText,
      aiGenerated: true,
      translations: {
        EN: { language: 'EN', ...aiData.translations.EN },
        ID: { language: 'ID', ...aiData.translations.ID },
        VI: { language: 'VI', ...aiData.translations.VI },
        ZH: { language: 'ZH', ...aiData.translations.ZH },
      },
    }))
    setSlugEdited(true)
  }



  const handleAIGenerate = async (prompt: string) => {
    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt) return

    setAiLoading(true)
    startProgressSequence()

    try {
      const response = await fetch('/api/admin/ai/article-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmedPrompt }),
      })

      const payload: AiApiResponse = await response.json()
      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.message ?? 'AI generation failed')
      }

      setAiStep(PROGRESS_STEPS[PROGRESS_STEPS.length - 1])
      applyAIResult(payload.data)
      setAiStep('Done')
      showToast({
        title: 'AI content generated successfully',
        description: 'Generated slug, cover, and translations filled in',
      })
    } catch (error) {
      showToast({
        title: 'AI generation failed',
        description: error instanceof Error ? error.message : 'Unable to generate article',
        variant: 'destructive',
      })
      setAiStep('')
    } finally {
      clearProgressSequence()
      setAiLoading(false)
    }
  }

  const handleCoverFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      if (typeof result === 'string') {
        setFormData(prev => ({
          ...prev,
          coverImageUrl: result,
        }))
      }
    }
    reader.readAsDataURL(file)
  }

  const handleClearCover = () => {
    setFormData(prev => ({ ...prev, coverImageUrl: '' }))
    if (coverInputRef.current) {
      coverInputRef.current.value = ''
    }
  }

  const validateForm = () => {
    if (!formData.slug.trim()) {
      showToast({ title: 'Error', description: 'Slug is required', variant: 'destructive' })
      return false
    }

    for (const lang of LANGUAGES) {
      const translation = formData.translations[lang.code]
      if (!translation.title.trim()) {
        showToast({
          title: 'Error',
          description: `Title is required for ${lang.label}`,
          variant: 'destructive',
        })
        return false
      }
    }

    if (formData.status === 'published' && !formData.publishedAt) {
      showToast({
        title: 'Error',
        description: 'Published date is required when status is published',
        variant: 'destructive',
      })
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)

    try {
      const leagueIdValue = parseOptionalNumber(formData.leagueId)
      const teamIdValue = parseOptionalNumber(formData.teamId)

      // Create article
      const sessionResponse = await supabase.auth.getSession()
      const session = sessionResponse.data.session
      const authHeaders = session?.access_token
        ? { Authorization: `Bearer ${session.access_token}` }
        : undefined

      const articleResponse = await fetch('/api/admin/articles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          slug: formData.slug,
          leagueId: leagueIdValue,
          teamId: teamIdValue,
          tagIds: formData.tagIds,
          type: formData.type,
          status: formData.status,
          publishedAt: formData.publishedAt || null,
          coverImageUrl: formData.coverImageUrl,
          coverAltText: formData.coverAltText,
          aiGenerated: formData.aiGenerated,
          aiScore: formData.aiScore ? Number(formData.aiScore) : null,
          hasErrors: formData.hasErrors,
        }),
      })

      const articlePayload = await parseJsonOrText(articleResponse)
      if (!articleResponse.ok) {
        throw new Error(articlePayload?.message || 'Failed to create article')
      }

      const { id } = articlePayload

      // Create translations
      const translationsResponse = await fetch(`/api/admin/articles/${id}/translations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        credentials: 'same-origin',
        body: JSON.stringify(
          Object.values(formData.translations).map(t => ({
            language: t.language,
            title: t.title,
            excerpt: t.excerpt,
            blocks: t.blocks,
            seoTitle: t.seoTitle,
            seoDescription: t.seoDescription,
          })),
        ),
      })

      const translationPayload = await parseJsonOrText(translationsResponse)
      if (!translationsResponse.ok) {
        throw new Error(translationPayload?.message || 'Failed to create translations')
      }

      showToast({
        title: 'Success',
        description: 'Article created successfully',
      })

      router.push('/admin/articles')
    } catch (error) {
      console.error('Error creating article:', error)
      showToast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create article',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const isPublished = formData.status === 'published'
  const canPublish = LANGUAGES.every(lang => formData.translations[lang.code].title.trim())

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content - takes 2 columns on large screens */}
        <div className="lg:col-span-2 space-y-6">
          {aiLoading && (
            <Card className="flex items-center gap-3 border-sky-300 bg-slate-900/80 shadow-lg text-white">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-t-white border-white/30" />
              <div>
                <p className="text-sm font-semibold">{aiStep || PROGRESS_STEPS[0]}</p>
                <p className="text-xs text-muted-foreground">Please wait, AI is generating content</p>
              </div>
            </Card>
          )}
          <div className="relative space-y-6">
            {aiLoading && (
              <div className="absolute inset-0 z-20 bg-slate-950/70" aria-hidden="true" />
            )}
            <div className={aiLoading ? 'relative z-10 space-y-6' : 'space-y-6'}>
              {/* Article Details Card */}
              <ChatCard
                className="max-w-none shadow-lg"
                onGenerate={handleAIGenerate}
                isGenerating={aiLoading}
              />
              <Card>
            <CardHeader>
              <CardTitle>Article Details</CardTitle>
              <CardDescription>Basic information about the article</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Slug */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Slug *</label>
                <Input
                  value={formData.slug}
                  onChange={handleSlugChange}
                  placeholder="article-slug"
                  className="font-mono text-sm"
                  required
                  disabled={aiLoading}
                />
              </div>

              {/* League, Team, and Tags */}
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">League</label>
                    <Select
                      value={formData.leagueId || NONE_SELECT_VALUE}
                      onValueChange={value =>
                        handleInputChange(
                          'leagueId',
                          value === NONE_SELECT_VALUE ? '' : value,
                        )
                      }
                      disabled={aiLoading || leaguesLoading}
                    >
                      <SelectTrigger className="w-full" disabled={aiLoading || leaguesLoading}>
                        <SelectValue placeholder={leaguesLoading ? 'Loading leagues…' : 'Select a league'} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NONE_SELECT_VALUE}>None</SelectItem>
                        {filteredLeagues.map(league => {
                          const leagueValue = league.api_league_id ?? league.id
                          if (leagueValue === undefined || leagueValue === null) return null
                          return (
                            <SelectItem key={`league-${leagueValue}`} value={String(leagueValue)}>
                              {league.name ?? `League ${leagueValue}`}
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                    {leaguesLoading && (
                      <p className="text-xs text-muted-foreground">Loading leagues…</p>
                    )}
                    {!leaguesLoading && filteredLeagues.length === 0 && (
                      <p className="text-xs text-muted-foreground">No leagues available at the moment.</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Team (optional)</label>
                    <Select
                      value={formData.teamId || NONE_SELECT_VALUE}
                      onValueChange={value =>
                        handleInputChange(
                          'teamId',
                          value === NONE_SELECT_VALUE ? '' : value,
                        )
                      }
                      disabled={aiLoading || teamsLoading}
                    >
                      <SelectTrigger className="w-full" disabled={aiLoading || teamsLoading}>
                        <SelectValue placeholder="Select a team (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NONE_SELECT_VALUE}>None</SelectItem>
                        {filteredTeamOptions.map(team => {
                          if (team.id === undefined || team.id === null) return null
                          return (
                            <SelectItem key={`team-${team.id}`} value={String(team.id)}>
                              {team.name ?? `Team ${team.id}`}
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                    {teamsLoading && (
                      <p className="text-xs text-muted-foreground">Loading teams…</p>
                    )}
                    {!teamsLoading && selectedLeagueId && filteredTeamOptions.length === 0 && (
                      <p className="text-xs text-muted-foreground">
                        No teams found for the selected league.
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Tags</label>
                    {formData.tagIds.length > 0 && (
                      <button
                        type="button"
                        className="text-xs font-semibold text-muted-foreground hover:text-foreground"
                        onClick={handleClearTags}
                      >
                        Clear tags
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tagsLoading ? (
                      <p className="text-xs text-muted-foreground">Loading tags…</p>
                    ) : tags.length === 0 ? (
                      <p className="text-xs text-muted-foreground">No tags available.</p>
                    ) : (
                      tags.map(tag => {
                        if (tag.id === undefined || tag.id === null) return null
                        const tagValue = String(tag.id)
                        const isSelected = formData.tagIds.includes(tagValue)
                        return (
                          <button
                            key={`tag-${tagValue}`}
                            type="button"
                            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                              isSelected
                                ? "border-sky-500 bg-sky-500/10 text-sky-500"
                                : "border-border text-foreground/70 hover:border-slate-400"
                            }`}
                            onClick={() => handleTagToggle(tag.id)}
                            aria-pressed={isSelected}
                          >
                            {tag.name ?? `Tag ${tagValue}`}
                          </button>
                        )
                      })
                    )}
                  </div>
                  {!tagsLoading && tagsError && (
                    <p className="text-xs text-destructive">{tagsError}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Select zero or more tags to associate with this article.
                  </p>
                </div>
              </div>

              {/* Type and Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Type *</label>
                  <Select value={formData.type} onValueChange={v => handleInputChange('type', v)} disabled={aiLoading}>
                    <SelectTrigger className="w-full" disabled={aiLoading}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ARTICLE_TYPES.map(type => (
                        <SelectItem key={type} value={type}>
                          {type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Status *</label>
                  <Select value={formData.status} onValueChange={v => handleInputChange('status', v)} disabled={aiLoading}>
                    <SelectTrigger className="w-full" disabled={aiLoading}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ARTICLE_STATUSES.map(status => (
                        <SelectItem key={status} value={status}>
                          {status.replace(/\b\w/g, l => l.toUpperCase())}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Published At - Only show if status is published */}
              {isPublished && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Published At *</label>
                  <Input
                    type="datetime-local"
                    value={formData.publishedAt}
                    onChange={e => handleInputChange('publishedAt', e.target.value)}
                    required={isPublished}
                    disabled={aiLoading}
                  />
                </div>
              )}

              {/* Cover Image */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Cover Image URL</label>
                <div className="flex items-center gap-2">
                  <Input
                    value={formData.coverImageUrl}
                    onChange={e => handleInputChange('coverImageUrl', e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    disabled={aiLoading}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => coverInputRef.current?.click()}
                    disabled={aiLoading}
                  >
                    Upload
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={!formData.coverImageUrl || aiLoading}
                    onClick={handleClearCover}
                  >
                    Clear
                  </Button>
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverFileChange}
                  className="hidden"
                />
              </div>

              {/* Cover Alt Text */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Cover Alt Text</label>
                <Input
                  value={formData.coverAltText}
                  onChange={e => handleInputChange('coverAltText', e.target.value)}
                  placeholder="Describe the cover image"
                  disabled={aiLoading}
                />
              </div>

              {formData.coverImageUrl && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Preview</p>
                  <div className="rounded-lg border border-slate-200">
                    <img
                      src={formData.coverImageUrl}
                      alt={formData.coverAltText || 'Cover preview'}
                      className="w-full max-h-[70vh] object-contain"
                      onError={event => {
                        ; (event.currentTarget as HTMLImageElement).style.display = 'none'
                      }}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          {/* Translations Card */}
          <Card>
            <CardHeader>
              <CardTitle>Translations</CardTitle>
              <CardDescription>Article content in different languages</CardDescription>
            </CardHeader>
              <CardContent className="flex justify-end">
                
            </CardContent>
            <CardContent>
              <Tabs defaultValue="EN" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                      {LANGUAGES.map(lang => (
                        <TabsTrigger key={lang.code} value={lang.code} disabled={aiLoading}>
                          {lang.code}
                        </TabsTrigger>
                      ))}
                    </TabsList>

                {LANGUAGES.map(lang => (
                  <TabsContent key={lang.code} value={lang.code} className="space-y-4">
                    {/* Title */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Title *</label>
                      <Input
                        value={formData.translations[lang.code].title}
                        onChange={
                          lang.code === 'EN'
                            ? handleEnglishTitleChange
                            : e =>
                              handleTranslationChange(lang.code, 'title', e.target.value)
                        }
                        placeholder={`Article title in ${lang.label}`}
                        required
                        disabled={aiLoading}
                      />
                      {lang.code === 'EN' && (
                        <p className="text-xs text-muted-foreground">
                          Slug will auto-generate from this title
                        </p>
                      )}
                    </div>

                    {/* Excerpt */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Excerpt</label>
                      <Textarea
                        value={formData.translations[lang.code].excerpt}
                        onChange={e => handleTranslationChange(lang.code, 'excerpt', e.target.value)}
                        placeholder={`Brief excerpt in ${lang.label}`}
                        rows={3}
                        disabled={aiLoading}
                      />
                    </div>

                    {/* Block-Based Content Editor */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Content - Block Editor</label>
                      <BlockEditor
                        blocks={formData.translations[lang.code].blocks}
                        onChange={blocks =>
                          handleTranslationChange(lang.code, 'blocks' as any, blocks as any)
                        }
                        language={lang.code}
                        isUploading={isUploading}
                        onUploadStateChange={setIsUploading}
                      />
                    </div>

                    {/* SEO Fields */}
                    <div className="pt-4 border-t space-y-4">
                      <h4 className="font-semibold text-sm">SEO</h4>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">SEO Title</label>
                        <Input
                          value={formData.translations[lang.code].seoTitle}
                          onChange={e =>
                            handleTranslationChange(lang.code, 'seoTitle', e.target.value)
                          }
                          placeholder="SEO optimized title"
                          disabled={aiLoading}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">SEO Description</label>
                        <Textarea
                          value={formData.translations[lang.code].seoDescription}
                          onChange={e =>
                            handleTranslationChange(lang.code, 'seoDescription', e.target.value)
                          }
                          placeholder="SEO description (max 160 characters)"
                          rows={3}
                          disabled={aiLoading}
                        />
                      </div>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>

        {/* Sidebar - takes 1 column on large screens */}
        <div className="space-y-6">
          {/* AI Settings Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* AI Generated Toggle */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">AI Generated</p>
                  <p className="text-xs text-muted-foreground">Mark if AI generated</p>
                </div>
                <Switch
                  checked={formData.aiGenerated}
                  onCheckedChange={checked => handleInputChange('aiGenerated', checked)}
                />
              </div>

              {/* AI Score */}
              <div className="space-y-2">
                <label className="text-sm font-medium">AI Score</label>
                <Input
                  type="number"
                  min="0"
                  max="1"
                  step="0.1"
                  value={formData.aiScore}
                  onChange={e => handleInputChange('aiScore', e.target.value ? Number(e.target.value) : '')}
                  placeholder="0.0 - 1.0"
                />
              </div>

              {/* Has Errors Toggle */}
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Has Errors</p>
                  <p className="text-xs text-muted-foreground">Flag for review</p>
                </div>
                <Switch
                  checked={formData.hasErrors}
                  onCheckedChange={checked => handleInputChange('hasErrors', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Submit Card */}
          <Card className="sticky top-8">
            <CardHeader>
              <CardTitle className="text-base">Publish</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                type="submit"
                disabled={loading || isUploading || aiLoading || (isPublished && !canPublish)}
                className="w-full"
              >
                {loading ? 'Creating...' : isUploading ? 'Uploading Images...' : 'Create Article'}
              </Button>

              {isPublished && !canPublish && (
                <p className="text-xs text-destructive text-center">
                  All language titles are required to publish
                </p>
              )}

              <Button type="button" variant="outline" className="w-full bg-transparent" disabled={loading || aiLoading}>
                Cancel
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
