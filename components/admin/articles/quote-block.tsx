'use client'

import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { QuoteBlock } from '@/lib/block-types'

interface QuoteBlockEditorProps {
  block: QuoteBlock
  onChange: (block: QuoteBlock) => void
}

export default function QuoteBlockEditor({ block, onChange }: QuoteBlockEditorProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Quote Text *</label>
        <Textarea
          value={block.text}
          onChange={e => onChange({ ...block, text: e.target.value })}
          placeholder="Enter the quote"
          rows={4}
          required
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Author</label>
        <Input
          value={block.author}
          onChange={e => onChange({ ...block, author: e.target.value })}
          placeholder="Author name (optional)"
        />
      </div>
    </div>
  )
}
