'use client'

import React, { useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { ImageBlock } from '@/lib/block-types'
import { Upload, X, Loader2, AlertCircle } from 'lucide-react'

interface ImageBlockEditorProps {
  block: ImageBlock
  onChange: (block: ImageBlock) => void
  onUploadStateChange?: (uploading: boolean) => void
}

export default function ImageBlockEditor({ block, onChange, onUploadStateChange }: ImageBlockEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string>('')

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploadError('')
    setIsUploading(true)
    onUploadStateChange?.(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Upload failed')
      }

      const { url } = await response.json()
      onChange({
        ...block,
        url,
        alt: block.alt || file.name,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed'
      setUploadError(message)
      console.error('[v0] Upload error:', error)
    } finally {
      setIsUploading(false)
      onUploadStateChange?.(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleRemoveImage = () => {
    onChange({
      ...block,
      url: '',
    })
  }

  const handleReplaceImage = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="space-y-4">
      {/* File Upload Section */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Image Upload *</label>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="gap-2"
          >
            {isUploading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="size-4" />
                Choose File
              </>
            )}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileSelect}
            disabled={isUploading}
            className="hidden"
          />
          {block.url && !isUploading && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReplaceImage}
              className="gap-2 bg-transparent"
            >
              Replace
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          PNG, JPEG, or WebP (max 10MB)
        </p>
      </div>

      {/* Upload Error */}
      {uploadError && (
        <div className="flex gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded">
          <AlertCircle className="size-4 text-destructive shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-destructive">Upload Error</p>
            <p className="text-xs text-destructive/80">{uploadError}</p>
          </div>
        </div>
      )}

      {/* Alt Text */}
      <div className="space-y-2">
        <label className="text-sm font-medium">
          Alt Text *
          {!block.alt && <span className="text-destructive ml-1">Required</span>}
        </label>
        <Input
          value={block.alt}
          onChange={e => onChange({ ...block, alt: e.target.value })}
          placeholder="Describe the image for accessibility"
          required
        />
      </div>

      {/* Caption */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Caption</label>
        <Textarea
          value={block.caption}
          onChange={e => onChange({ ...block, caption: e.target.value })}
          placeholder="Optional image caption"
          rows={3}
        />
      </div>

      {/* Image Preview */}
      {block.url && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Preview</p>
          <div className="relative inline-block">
            <img
              src={block.url || "/placeholder.svg"}
              alt={block.alt}
              className="max-w-full h-auto rounded border border-muted max-h-64"
              onError={e => {
                ;(e.currentTarget as HTMLImageElement).style.display = 'none'
              }}
            />
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleRemoveImage}
              className="absolute top-2 right-2 gap-1 p-1.5 h-auto"
            >
              <X className="size-4" />
            </Button>
          </div>
          {block.caption && (
            <p className="text-xs text-muted-foreground italic">{block.caption}</p>
          )}
        </div>
      )}

      {/* No Image State */}
      {!block.url && (
        <div className="p-4 border-2 border-dashed rounded-lg text-center bg-muted/30">
          <Upload className="size-8 text-muted-foreground mx-auto mb-2 opacity-50" />
          <p className="text-sm text-muted-foreground">
            No image uploaded yet
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Click "Choose File" to upload an image
          </p>
        </div>
      )}
    </div>
  )
}
